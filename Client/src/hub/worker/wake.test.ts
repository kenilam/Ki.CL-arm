import assert from 'node:assert/strict';
import { type TestContext, test } from 'node:test';

import type { Obstacle } from 'arm/protocol';
import { TICK } from 'arm/physics/constants';

import { build } from './build';
import { FRAME } from './constants';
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
    playing: true,
    blocks: null,
    drawn: null,
    list: 0,
    inbox: [],
  };

  build(session, [], []);
  t.after(() => {
    clearInterval(session.loop ?? undefined);
  });

  return {
    session,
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
