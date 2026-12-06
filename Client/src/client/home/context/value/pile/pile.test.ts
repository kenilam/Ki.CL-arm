import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { capacity, pallet, untouched } from '.';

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

  test('is untouched until a case is queued or taken from it', () => {
    const at = { parent: { q: 0, r: 0 }, slot: 3 as const };
    const to = { q: 1, r: 0 };
    const fresh = {
      ...pallet({ at, to, count: 8 }),
      claimed: null,
      leaving: false,
      version: 0,
    };

    assert.ok(untouched(fresh));
    assert.ok(!untouched({ ...fresh, version: 1 }));
    assert.ok(!untouched({ ...fresh, cases: fresh.cases.slice(1) }));
  });
});
