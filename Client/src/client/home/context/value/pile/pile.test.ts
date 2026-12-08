import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { capacity, locked, pallet } from '.';

describe('a pile', () => {
  test('holds its count, built the same from the same slot', () => {
    const at = { parent: { q: 0, r: 0 }, slot: 3 as const };
    const to = { q: 1, r: 0 };
    const first = pallet({ at, to, count: 8 });

    assert.equal(first.cases.length, 8);
    assert.deepEqual(first.cases, pallet({ at, to, count: 8 }).cases);
    assert.notDeepEqual(
      first.cases,
      pallet({ at: { ...at, slot: 4 }, to, count: 8 }).cases
    );
  });

  test('holds no more than its capacity, which a larger count stops at', () => {
    const at = { parent: { q: 0, r: 0 }, slot: 3 as const };
    const to = { q: 1, r: 0 };
    const most = capacity({ at });

    assert.ok(most >= 12);
    assert.equal(pallet({ at, to, count: most + 5 }).cases.length, most);
  });

  test('is locked once an arm holds it, a case on it is queued or a case has left it, not when its destination changes', () => {
    const at = { parent: { q: 0, r: 0 }, slot: 3 as const };
    const to = { q: 1, r: 0 };
    const fresh = {
      ...pallet({ at, to, count: 8 }),
      claimed: null,
      leaving: false,
      version: 0,
    };

    assert.equal(locked(fresh), null);
    assert.equal(locked({ ...fresh, version: 1 }), null);
    assert.equal(locked({ ...fresh, claimed: 'arm-a' }), 'held');
    assert.equal(locked({ ...fresh, leaving: true }), 'leaving');
    assert.equal(locked({ ...fresh, queue: [fresh.cases[0].id] }), 'queued');
    assert.equal(locked({ ...fresh, cases: fresh.cases.slice(1) }), 'started');
  });
});
