import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Event } from 'arm/station/events';

import { LINGER } from './constants';
import { handlers } from './handlers';
import type { Troubles } from './types';

const watch = () => {
  const troubles = new Map<string, Troubles>();
  const change = (arm: string, changed: (was: Troubles) => Troubles) => {
    troubles.set(
      arm,
      changed(troubles.get(arm) ?? { states: new Map(), moments: [] })
    );
  };
  const on = handlers({
    change,
    opening: { current: new Map() },
    settle: (arm) => {
      change(arm, ({ states }) => {
        return { states, moments: [] };
      });
    },
    state: (arm, id, trouble) => {
      change(arm, ({ moments, states }) => {
        const next = new Map(states);

        if (trouble) {
          next.set(id, trouble);
        } else {
          next.delete(id);
        }

        return { moments, states: next };
      });
    },
  });

  return {
    say: (arm: string, event: Event) => {
      on(arm, event);
    },
    shown: (arm: string) => {
      const { moments = [], states = new Map() } = troubles.get(arm) ?? {};

      return {
        moments: moments.map(({ key }) => {
          return key;
        }),
        states: [...states].map(([id, { key }]) => {
          return `${id} ${key}`;
        }),
      };
    },
  };
};

test('a stop lasts from the alarm to the calm, worded by the note after the alarm', () => {
  const { say, shown } = watch();

  say('a', { type: 'alarm' });
  say('a', { type: 'note', key: 'stuck', level: 'error' });
  assert.deepEqual(shown('a').states, ['stop stuck']);

  say('a', { type: 'note', key: 'found_way', level: 'confirm' });
  say('a', { type: 'calm' });
  assert.deepEqual(shown('a'), { moments: [], states: [] });
});

test('a P0 the arm answers itself lasts until it has answered it, worded by the note after it, and the alarm takes its place (D176)', () => {
  const { say, shown } = watch();

  say('a', { type: 'answer' });
  say('a', {
    type: 'note',
    key: 'held',
    level: 'warning',
    values: { obstacles: ['o1'] },
  });
  assert.deepEqual(shown('a'), { moments: [], states: ['answer held'] });

  say('a', { type: 'alarm' });
  say('a', { type: 'note', key: 'stuck', level: 'error' });
  assert.deepEqual(shown('a').states, ['stop stuck']);

  say('a', { type: 'calm' });
  say('a', { type: 'answer' });
  say('a', { type: 'note', key: 'held', level: 'warning' });
  assert.deepEqual(shown('a').states, ['answer held']);

  say('a', { type: 'answered' });
  assert.deepEqual(shown('a'), { moments: [], states: [] });
});

test('a case given up lasts until it is taken back', () => {
  const { say, shown } = watch();

  say('a', { type: 'refuse', target: 'c1', across: [] });
  say('a', {
    type: 'note',
    key: 'no_path',
    level: 'error',
    values: { case: 'c1' },
  });
  say('a', { type: 'refuse', target: 'c2', across: [] });
  say('a', {
    type: 'note',
    key: 'no_room_belt',
    level: 'error',
    values: { case: 'c2' },
  });
  assert.deepEqual(shown('a').states, [
    'case:c1 no_path',
    'case:c2 no_room_belt',
  ]);

  say('a', { type: 'unpark', target: 'c1' });
  assert.deepEqual(shown('a').states, ['case:c2 no_room_belt']);
});

test('a belt is stopped from its stopped note to its running note', () => {
  const { say, shown } = watch();

  say('b', {
    type: 'note',
    key: 'belt_stopped',
    level: 'warning',
    values: { obstacles: ['cone-1'] },
  });
  assert.deepEqual(shown('b').states, ['belt belt_stopped']);

  say('b', { type: 'note', key: 'belt_running', level: 'confirm' });
  assert.deepEqual(shown('b').states, []);
});

test('a unit beyond the cap stands by from its standby note to its resumed note (D187)', () => {
  const { say, shown } = watch();

  say('a', { type: 'note', key: 'standby', level: 'info' });
  assert.deepEqual(shown('a').states, ['standby standby']);

  say('a', { type: 'note', key: 'resumed', level: 'confirm' });
  assert.deepEqual(shown('a'), { moments: [], states: [] });
});

test('any other warning or error is a moment, and the rest is news', (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });

  const { say, shown } = watch();

  say('a', { type: 'note', key: 'held', level: 'warning' });
  say('a', {
    type: 'note',
    key: 'lost',
    level: 'warning',
    values: { case: 'c1' },
  });
  say('a', {
    type: 'note',
    key: 'picked',
    level: 'confirm',
    values: { case: 'c2' },
  });
  assert.deepEqual(shown('a'), { moments: ['held', 'lost'], states: [] });
});

test("an arm's moments leave together once it has said no warning or error for a while", (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });

  const { say, shown } = watch();

  say('a', { type: 'alarm' });
  say('a', { type: 'note', key: 'stuck', level: 'error' });
  say('a', { type: 'note', key: 'held', level: 'warning' });
  say('b', { type: 'note', key: 'held', level: 'warning' });
  context.mock.timers.tick(LINGER - 1000);
  say('a', {
    type: 'note',
    key: 'lost',
    level: 'warning',
    values: { case: 'c1' },
  });
  context.mock.timers.tick(1000);
  assert.deepEqual(
    shown('a').moments,
    ['held', 'lost'],
    'a newer warning puts off the older one'
  );
  assert.deepEqual(shown('b').moments, [], 'each arm keeps its own time');

  say('a', {
    type: 'note',
    key: 'picked',
    level: 'confirm',
    values: { case: 'c2' },
  });
  context.mock.timers.tick(LINGER - 1001);
  assert.deepEqual(
    shown('a').moments,
    ['held', 'lost'],
    'they stay until the newest has shown its while'
  );

  context.mock.timers.tick(1);
  assert.deepEqual(
    shown('a'),
    { moments: [], states: ['stop stuck'] },
    'news puts nothing off, and a state stays'
  );
});
