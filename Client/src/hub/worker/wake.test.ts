import assert from 'node:assert/strict';
import { type TestContext, test } from 'node:test';

import type { Box } from 'arm/protocol';

import { build } from './build';
import { receive } from './receive';
import type { Outbound, Session } from './types';
import { wake } from './wake';

const block = (x: number): Box => {
  return {
    id: 'block-1',
    min: { x, y: 0, z: 0 },
    max: { x: x + 0.5, y: 0.5, z: 0.5 },
  };
};

const start = (t: TestContext) => {
  const posted: Outbound[] = [];
  const session: Session = {
    post: (messages) => {
      posted.push(...messages);
    },
    hub: null,
    wire: null,
    last: 0,
    shown: '',
    laid: 0,
    edit: 0,
    answered: 0,
    loop: null,
    rode: new Map(),
    feeds: new Map(),
    blocks: null,
    drawn: null,
    list: 0,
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

test('the newest list sent between wakes is applied and named in the report', (t) => {
  const { session, reported } = start(t);

  receive(session, { type: 'block', list: 1, boxes: [block(0)], moved: true });
  receive(session, { type: 'block', list: 2, boxes: [block(1)], moved: true });
  wake(session);

  assert.deepEqual(reported(), {
    type: 'obstacles',
    list: 2,
    boxes: [block(1)],
  });
});

test('a list a new floor drops is still named in the next report', (t) => {
  const { session, reported } = start(t);

  receive(session, { type: 'block', list: 1, boxes: [block(0)], moved: true });
  build(session, [], []);
  wake(session);

  assert.deepEqual(reported(), { type: 'obstacles', list: 1, boxes: [] });
});
