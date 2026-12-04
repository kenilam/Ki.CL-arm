import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { pallet } from '.';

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
});
