import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Frame, Inbound, Outbound } from 'arm/hub/worker';

import { keep } from './keep';
import type { Kept } from './types';

const floor = (byte: number) => {
  return new Uint8Array([byte]);
};

const hold = (on: boolean): Inbound => {
  return { type: 'hold', on };
};

test('keeps the newest copy, sends again only what came after it, and passes the rest of the batch on (D202, D206)', () => {
  // The `load` was the first message, then four more.
  const kept = {
    sent: 5,
    copy: { floor: floor(1), heard: 1 },
    resend: [hold(true), hold(false), hold(true), hold(false)],
    frames: new Map(),
  } as Kept;
  const told = keep(kept, [
    { type: 'built' },
    { type: 'copy', floor: floor(2), heard: 3 },
  ] satisfies Outbound[]);

  assert.deepEqual(told, [{ type: 'built' }], 'the copy goes no further');
  assert.deepEqual(kept.copy, { floor: floor(2), heard: 3 });
  assert.deepEqual(kept.resend, [hold(true), hold(false)], 'the last two');

  keep(kept, [{ type: 'copy', floor: floor(3), heard: 2 }]);
  assert.deepEqual(kept.copy?.heard, 3, 'an older copy is left');
  assert.equal(kept.resend.length, 2);
});

test("keeps the newest frame of each arm's telemetry, each line's riders, the loose cases and the walkers, and passes them on (D207)", () => {
  const kept = {
    sent: 1,
    copy: null,
    resend: [] as Inbound[],
    frames: new Map<string, Frame>(),
  } as Kept;
  const telemetry = (arm: string, at: number) => {
    return {
      type: 'event',
      hex: { q: 0, r: 0 },
      arm,
      event: { type: 'telemetry', report: { arm, at } },
    } as unknown as Frame;
  };
  const riders = (line: string, at: number) => {
    return {
      type: 'riders',
      line,
      riders: [{ id: 'c1', at }],
      running: true,
    } as unknown as Frame;
  };
  const note = {
    type: 'event',
    hex: { q: 0, r: 0 },
    arm: 'arm-a',
    event: { type: 'note', key: 'picked', level: 'info' },
  } as Frame;
  const batch: Outbound[] = [
    telemetry('arm-a', 1),
    telemetry('arm-b', 1),
    riders('line', 1),
    { type: 'loose', cases: [] },
    { type: 'walkers', walkers: [] },
    note,
    telemetry('arm-a', 2),
    riders('line', 2),
    riders('other', 1),
  ];

  assert.deepEqual(keep(kept, batch), batch, 'every frame goes on');
  assert.deepEqual(Object.fromEntries(kept.frames), {
    'telemetry arm-a': telemetry('arm-a', 2),
    'telemetry arm-b': telemetry('arm-b', 1),
    'riders line': riders('line', 2),
    'riders other': riders('other', 1),
    loose: { type: 'loose', cases: [] },
    walkers: { type: 'walkers', walkers: [] },
  });
});
