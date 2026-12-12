import assert from 'node:assert/strict';
import { test } from 'node:test';

import { neighbour } from 'arm/grid/hex';
import { create } from 'arm/hub/hub';
import { local } from 'arm/station/local';

import { flush } from './flush';
import { learning } from './learning';
import { meter } from './meter';
import type { Inbound, Session } from './types';
import * as physics from 'arm/physics';

await physics.load();

const A = { q: 0, r: 0 };
const B = neighbour(A, 0);

/** A session over a running hub of one arm, its station on this thread. */
const start = () => {
  const hub = create({
    cells: [{ hex: A, arm: 'arm-a' }],
    lines: [],
    connect: local,
  });
  const session: Session = {
    post: () => {},
    hub,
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

  hub.load(A);
  hub.tick(1);

  return { hub, session };
};

const added: Inbound = {
  type: 'structure',
  edit: 1,
  cells: [
    { hex: A, arm: 'arm-a' },
    { hex: B, arm: 'arm-b' },
  ],
  lines: [],
};

test('what the console sends while the arms answer a tick waits for their answer', () => {
  const { session } = start();

  session.ticking = true;
  session.inbox.push(added);
  flush(session);

  assert.equal(session.inbox.length, 1);
  assert.equal(session.edit, 0);

  session.ticking = false;
  flush(session);

  assert.equal(session.inbox.length, 0);
  assert.equal(session.edit, 1);
});

test("after a change to a station, the next message waits for the tick that answers it, since it's read from the stations' pictures", () => {
  const { hub, session } = start();

  session.inbox.push(added, { type: 'hold', on: true });
  flush(session);

  assert.equal(session.edit, 1);
  assert.equal(session.inbox.length, 1);

  hub.tick(1);
  flush(session);

  assert.equal(session.inbox.length, 0);
});
