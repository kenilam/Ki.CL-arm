import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { fits } from './fits';
import { reach } from './reach';
import type { Room } from './types';

const box = (id: string, x0: number, x1: number) => {
  return { id, min: { x: x0, y: 0, z: 0 }, max: { x: x1, y: 1, z: 1 } };
};

describe('the room', () => {
  test('reaches each side of an obstacle out to what stands beside it', () => {
    const crate = box('crate', 0, 1);
    const room: Room = {
      stations: [],
      lines: [],
      targets: [],
      obstacles: [crate, box('left', -2, -1), box('right', 1.5, 2.5)],
    };
    const { low, high } = reach(room, crate, 'x');

    assert.ok(Math.abs(low - -1) < 0.011, `low ${low}`);
    assert.ok(Math.abs(high - 1.5) < 0.011, `high ${high}`);
    assert.equal(fits(room, box('crate', -1, 1.5)), true);
    assert.equal(fits(room, box('crate', -1.1, 1.5)), false);
  });
});
