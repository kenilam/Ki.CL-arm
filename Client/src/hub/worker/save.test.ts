import assert from 'node:assert/strict';
import { type TestContext, test } from 'node:test';

import { neighbour } from 'arm/grid/hex';
import * as physics from 'arm/physics';
import { TICK } from 'arm/physics/constants';
import { local } from 'arm/station/local';

import * as link from 'arm/hub/link';

import { copy } from './copy';
import { flush } from './flush';
import * as sessions from './session';
import type { Inbound, Outbound, Saved } from './types';

await physics.load();

const A = { q: 0, r: 0 };
const B = neighbour(A, 0);

/** A hub thread's session on this thread, its clock stopped so the test runs the floor itself. */
const open = (t: TestContext) => {
  const posted: Outbound[] = [];
  const session = sessions.create({
    post: (messages) => {
      posted.push(...messages);
    },
    connect: local,
  });
  const send = (message: Inbound) => {
    session.inbox.push(message);
    flush(session);
    clearInterval(session.loop ?? undefined);
  };

  const run = (until: () => boolean) => {
    for (let at = 0; at < 60 && !until(); at += 8 * TICK) {
      session.hub!.tick(8);
      flush(session);
    }
  };

  t.after(() => {
    clearInterval(session.loop ?? undefined);
    session.hub?.close();
  });

  return { session, posted, send, run };
};

/** The first message of `type` posted, once a save or a load has posted it. */
const posting = async <K extends Outbound['type']>(
  posted: Outbound[],
  type: K
) => {
  const found = () => {
    return posted.find((message) => {
      return message.type === type;
    }) as Extract<Outbound, { type: K }> | undefined;
  };

  for (let tries = 0; tries < 500 && !found(); tries += 1) {
    await new Promise((settled) => {
      return setTimeout(settled, 10);
    });
  }

  return found();
};

const pallet = {
  id: 'p1',
  at: { parent: A, slot: 3 as const },
  to: B,
  queue: ['c1'],
  count: 1,
  cases: [
    {
      id: 'c1',
      mass: 5,
      size: [0.5, 0.3, 0.4] as [number, number, number],
      at: { x: 0, y: 0.294, z: 0 },
      yaw: 0,
    },
  ],
};

test('a floor saved by one hub thread goes on in another from where it was, told to the page as the same floor (D190, D198)', async (t) => {
  const old = open(t);

  old.send({
    type: 'floor',
    floor: {
      cells: [
        { hex: A, arm: 'arm-a' },
        { hex: B, arm: 'arm-b' },
      ],
      lines: [{ id: 'line', cells: [A, B] }],
      pallets: [],
    },
  });
  old.send({ type: 'place', edit: 2, target: pallet });
  old.send({ type: 'block', list: 4, boxes: [], moved: false });

  const hub = old.session.hub!;

  old.run(() => {
    return Boolean(hub.riders.get('line')?.length);
  });

  assert.equal(hub.riders.get('line')?.length, 1, 'a case rides the belt');

  const riders = structuredClone(hub.riders);

  old.session.inbox.push({ type: 'save' }, { type: 'hold', on: true });
  flush(old.session);

  assert.ok(!hub.held(), 'the hold waits for the save');

  const saved = await posting(old.posted, 'saved');

  assert.ok(saved, 'the floor is saved');

  const fresh = open(t);

  fresh.send({ type: 'load', floor: saved.floor });

  assert.ok(
    await posting(fresh.posted, 'layouts'),
    'the page is told the floor'
  );
  assert.ok(
    !fresh.posted.some(({ type }) => {
      return type === 'built';
    }),
    'not as a new floor'
  );
  assert.deepEqual(
    fresh.posted.find(({ type }) => {
      return type === 'layouts';
    }),
    { type: 'layouts', edit: 2, ...fresh.session.hub!.layouts() },
    'with the edit the page last made'
  );
  assert.equal(fresh.session.list, 4, 'the obstacle list carries');
  assert.deepEqual(fresh.session.blocks, { boxes: [], moved: false });
  assert.ok(fresh.session.hub!.held(), 'the hold that waited is done');
  assert.deepEqual(fresh.session.hub!.riders, riders, 'the case rides on');

  const again = fresh.session.hub!;

  fresh.send({ type: 'hold', on: false });
  fresh.run(() => {
    return Boolean(again.stations.get('1,0')!.snapshot().cases.c1);
  });

  assert.ok(
    again.stations.get('1,0')!.snapshot().cases.c1,
    'stacked on a pallet at the end of the line'
  );
});

test('an arm saved carrying its case to the belt sets it on the belt once loaded, as the saved job still finds where it lets go (D190)', async (t) => {
  const old = open(t);

  old.send({
    type: 'floor',
    floor: {
      cells: [
        { hex: A, arm: 'arm-a' },
        { hex: B, arm: 'arm-b' },
      ],
      lines: [{ id: 'line', cells: [A, B] }],
      pallets: [],
    },
  });
  old.send({ type: 'place', edit: 2, target: pallet });
  old.send({ type: 'block', list: 4, boxes: [], moved: false });

  const hub = old.session.hub!;

  old.run(() => {
    return hub.stations.get('0,0')!.snapshot().holding !== null;
  });

  assert.ok(
    hub.stations.get('0,0')!.snapshot().holding,
    'arm A carries the case'
  );
  assert.ok(!hub.riders.get('line')?.length, 'nothing rides the belt yet');

  old.session.inbox.push({ type: 'save' });
  flush(old.session);

  const saved = await posting(old.posted, 'saved');
  const fresh = open(t);

  fresh.send({ type: 'load', floor: saved!.floor });
  await posting(fresh.posted, 'layouts');

  const again = fresh.session.hub!;

  fresh.run(() => {
    return Boolean(again.riders.get('line')?.length);
  });

  assert.equal(again.riders.get('line')?.length, 1, 'the case rides the belt');
});

test("a copy leaves every world out, and the floor goes on before it's gzipped (D204)", async (t) => {
  const { session, posted, send } = open(t);

  send({
    type: 'floor',
    floor: { cells: [{ hex: A, arm: 'arm-a' }], lines: [], pallets: [] },
  });
  send({ type: 'place', edit: 2, target: pallet });
  copy(session, session.hub!);
  assert.equal(session.moving, false, 'ticks go on once the stations answer');

  const sent = await posting(posted, 'copy');
  const saved = sent && (link.unpack(await link.gunzip(sent.floor)) as Saved);
  const [station] = saved ? [...saved.hub.stations.values()] : [];

  assert.deepEqual(
    [station?.thread.station.scratch, station?.thread.station.trial],
    [null, null],
    "the planner's worlds"
  );
  assert.equal(station?.thread.arm.world, null, "the arm's world");
  assert.deepEqual(
    saved?.inbox.map(({ type }) => {
      return type;
    }),
    ['place'],
    "with what the hub hasn't done yet"
  );
});

test('a floor taken over from its copy builds every world here, moves each body to its newest frame and says so once (D207, D208, D209)', async (t) => {
  const old = open(t);

  old.send({
    type: 'floor',
    floor: {
      cells: [
        { hex: A, arm: 'arm-a' },
        { hex: B, arm: 'arm-b' },
      ],
      lines: [{ id: 'line', cells: [A, B] }],
      pallets: [],
    },
  });
  old.send({ type: 'place', edit: 2, target: pallet });

  const hub = old.session.hub!;

  old.run(() => {
    return Boolean(hub.riders.get('line')?.length);
  });
  copy(old.session, hub);

  const sent = await posting(old.posted, 'copy');

  assert.ok(sent, 'the floor is copied');

  const [rider] = hub.riders.get('line')!;
  const ahead = { ...rider, at: rider.at + 0.25 };
  const fresh = open(t);

  fresh.send({
    type: 'load',
    floor: sent.floor,
    frames: [{ type: 'riders', line: 'line', riders: [ahead], running: true }],
  });

  assert.ok(
    await posting(fresh.posted, 'layouts'),
    'the page is told the floor'
  );

  const again = fresh.session.hub!;

  assert.deepEqual(
    again.riders.get('line'),
    [ahead],
    'the case rides on from its newest frame'
  );
  assert.ok(
    [...again.stations.values()].every(({ building }) => {
      return !building;
    }),
    'every station built its worlds'
  );
  const said = (key: string) => {
    return fresh.posted.filter((message) => {
      return (
        (message.type === 'note' || message.type === 'event') &&
        message.event.type === 'note' &&
        message.event.key === key
      );
    });
  };

  // The page is told as the hub thread wakes, so this waits for its clock.
  for (let tries = 0; tries < 500 && said('takeover').length < 3; tries += 1) {
    await new Promise((settled) => {
      return setTimeout(settled, 10);
    });
  }

  assert.deepEqual(
    said('takeover').map(({ type }) => {
      return type;
    }),
    ['note', 'event', 'event'],
    'the floor says it once, and each arm on its badge'
  );
});
