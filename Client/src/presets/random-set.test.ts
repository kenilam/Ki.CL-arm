import assert from 'node:assert/strict';
import { test } from 'node:test';

import { randomSet } from './random-set';

test('a random set takes from one of the ids to all of them, each once (D246)', () => {
  const ids = Array.from({ length: 12 }, (_, at) => {
    return `case-${at}`;
  });
  const sizes = new Set<number>();

  for (let run = 0; run < 2000; run += 1) {
    const set = randomSet(ids);

    assert.equal(new Set(set).size, set.length);
    assert.ok(
      set.every((id) => {
        return ids.includes(id);
      })
    );
    sizes.add(set.length);
  }

  assert.deepEqual(
    [...sizes].sort((a, b) => {
      return a - b;
    }),
    ids.map((_, at) => {
      return at + 1;
    })
  );
  assert.deepEqual(randomSet([]), []);
});
