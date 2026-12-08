import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { Target } from 'arm/hub/board';

import { stamp } from './stamp';

const pallet = (count: number): Target => {
  return {
    id: '0,0/3',
    at: { parent: { q: 0, r: 0 }, slot: 3 },
    to: { q: 1, r: 0 },
    queue: [],
    cases: Array.from({ length: count }, (_, index) => {
      return {
        id: `c${index}`,
        mass: 5,
        size: [0.5, 0.3, 0.4],
        at: { x: 0, y: 0.294 * (index + 1), z: 0 },
        yaw: 0,
      };
    }),
    count,
    version: 0,
    claimed: null,
    leaving: false,
  };
};

describe('the board stamp', () => {
  test('changes when a pallet is placed again with another count', () => {
    assert.notEqual(stamp([pallet(6)]), stamp([pallet(3)]));
  });
});
