import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { Obstacle } from 'arm/protocol';

import { limits } from './limits';

const walker = (x: number, z: number, height: number): Obstacle => {
  const half = (height * 0.25) / 1.75;

  return {
    id: 'w1',
    shape: 'walker',
    min: { x: x - half, y: 0, z: z - half },
    max: { x: x + half, y: height, z: z + half },
  };
};

describe('a walker height field (D188)', () => {
  test('stops at the tallest walker that fits where it stands now, and sizes it all round, still put where it was put', () => {
    const limit = limits({
      box: walker(0, 0, 1.75),
      standing: walker(5, 5, 1.75),
      dimension: 'height',
      reach: { x: { low: 4.73, high: 8 }, z: { low: 0, high: 10 } },
    });

    assert.equal(limit.value, 1.75);
    assert.equal(limit.min, 1.4);
    assert.equal(limit.max, 1.89, '0.27 m to the side leaves room for 1.89 m');
    assert.deepEqual(limit.at(1.8), walker(0, 0, 1.8));
    assert.deepEqual(limit.stands(1.8), walker(5, 5, 1.8));
  });

  test('goes no taller than 2 m with room to spare', () => {
    const limit = limits({
      box: walker(0, 0, 1.75),
      standing: walker(0, 0, 1.75),
      dimension: 'height',
      reach: { x: { low: -5, high: 5 }, z: { low: -5, high: 5 } },
    });

    assert.equal(limit.max, 2);
  });
});
