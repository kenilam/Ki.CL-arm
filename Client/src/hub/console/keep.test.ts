import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Inbound, Outbound } from 'arm/hub/worker';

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
