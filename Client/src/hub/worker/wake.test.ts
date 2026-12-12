import assert from 'node:assert/strict';
import { type TestContext, test } from 'node:test';

import type { Obstacle } from 'arm/protocol';
import { TICK } from 'arm/physics/constants';

import { build } from './build';
import { FRAME } from './constants';
import { learning } from './learning';
import { meter } from './meter';
import { receive } from './receive';
import type { Outbound, Session } from './types';
import { wake } from './wake';

const block = (x: number): Obstacle => {
  return {
    id: 'block-1',
    shape: 'block',
    min: { x, y: 0, z: 0 },
    max: { x: x + 0.5, y: 0.5, z: 0.5 },
  };
};

/** Once the arms have answered the tick a wake sent, and the page has been told. */
const answered = () => {
  return new Promise((settled) => {
    return setImmediate(settled);
  });
};

const start = (t: TestContext) => {
  const posted: Outbound[] = [];
  const session: Session = {
    post: (messages) => {
      posted.push(...messages);
    },
    hub: null,
    last: 0,
    owed: 0,
    ticking: false,
    shown: '',
    laid: 0,
    edit: 0,
    answered: 0,
    loop: null,
    rode: new Map(),
    loose: '',
    walked: '',
    playing: true,
    blocks: null,
    drawn: null,
    list: 0,
    inbox: [],
    meter: meter({ since: 0 }),
    learning: learning(),
  };

  build(session, [], []);
  t.after(() => {
    clearInterval(session.loop ?? undefined);
  });

  return {
    session,
    posted,
    reported: () => {
      return posted
        .filter((message) => {
          return message.type === 'obstacles';
        })
        .at(-1);
    },
  };
};

test('the newest list sent between wakes is applied and named in the report', async (t) => {
  const { session, reported } = start(t);

  receive(session, { type: 'block', list: 1, boxes: [block(0)], moved: true });
  receive(session, { type: 'block', list: 2, boxes: [block(1)], moved: true });
  wake(session);
  await answered();

  assert.deepEqual(reported(), {
    type: 'obstacles',
    list: 2,
    boxes: [block(1)],
  });
});

test('a list a new floor drops is still named in the next report', async (t) => {
  const { session, reported } = start(t);

  receive(session, { type: 'block', list: 1, boxes: [block(0)], moved: true });
  build(session, [], []);
  wake(session);
  await answered();

  assert.deepEqual(reported(), { type: 'obstacles', list: 1, boxes: [] });
});

test('a wake runs the floor for the whole steps gone by, a frame at most, and none while the arms still answer the last', async (t) => {
  const { session } = start(t);
  const hub = session.hub!;
  const own = hub.tick;
  const ticked: number[] = [];

  clearInterval(session.loop ?? undefined);
  hub.tick = (steps) => {
    ticked.push(steps);

    return own(steps);
  };

  session.last = performance.now() - 1000;
  wake(session);
  wake(session);

  assert.deepEqual(ticked, [Math.floor(FRAME / TICK)]);

  await answered();
  wake(session);

  assert.equal(ticked.length, 2);
});

test('once a second the page is told how hard the floor works, its pace the floor time over the real time gone by (D186)', async (t) => {
  const { session, posted } = start(t);
  const latest = () => {
    return posted.findLast((message) => {
      return message.type === 'stats';
    });
  };

  clearInterval(session.loop ?? undefined);
  // A wake held up for a second runs a frame of floor time at most.
  session.last = performance.now() - 1000;
  session.meter.since = performance.now() - 1000;
  wake(session);
  await answered();

  const stats = latest();

  assert.ok(stats?.type === 'stats', 'no report');
  assert.ok(
    stats.pace !== null && Math.abs(stats.pace - FRAME) < 0.005,
    `pace ${stats.pace}`
  );
  assert.equal(stats.steps, Math.floor(FRAME / TICK));
  assert.deepEqual(stats.arms, []);

  session.hub!.play(false);
  session.meter.since = performance.now() - 1000;
  wake(session);
  await answered();

  const paused = latest();

  assert.ok(paused?.type === 'stats' && paused !== stats, 'no second report');
  assert.equal(paused.pace, null, 'no pace while paused');
});
