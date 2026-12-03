import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { layout } from 'arm/grid/layout';
import { forward, HOME } from 'arm/model/kinematics';

import { fits } from './fits';
import { moves } from './moves';
import { turned } from './turned';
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

  test('keeps an obstacle out of an arm as it is posed, not only off its base', () => {
    const pad = forward(HOME);
    const at = (dx: number) => {
      return {
        id: 'crate',
        min: { x: pad.x - 0.2 + dx, y: pad.y - 0.2, z: pad.z - 0.2 },
        max: { x: pad.x + 0.2 + dx, y: pad.y + 0.2, z: pad.z + 0.2 },
      };
    };
    const room: Room = {
      stations: [
        {
          hex: { q: 0, r: 0 },
          layout: layout({ belts: [] }),
          cases: [],
          outbound: [],
          joints: HOME,
        },
      ],
      lines: [],
      targets: [],
      obstacles: [],
    };

    assert.equal(fits(room, at(0)), false, 'round the gripper');
    assert.equal(fits(room, at(3)), true, 'well clear of it');
    assert.equal(moves(room, at(3), at(0)), false, 'not into the arm');
    assert.equal(
      moves(room, at(0), at(3)),
      true,
      'away from an arm that swung into it'
    );
  });

  test('turns an obstacle a quarter only where the turned obstacle fits', () => {
    const wall = {
      id: 'wall-1',
      min: { x: -1, y: 0, z: -0.1 },
      max: { x: 1, y: 1, z: 0.1 },
    };
    const room = (obstacles: Room['obstacles']): Room => {
      return { stations: [], lines: [], targets: [], obstacles };
    };
    const beside = {
      id: 'block-1',
      min: { x: -0.3, y: 0, z: 0.5 },
      max: { x: 0.3, y: 1, z: 1.1 },
    };

    assert.deepEqual(turned(wall).min, { x: -0.1, y: 0, z: -1 });
    assert.deepEqual(turned(turned(wall)), wall, 'two turns stand as one did');
    assert.equal(fits(room([wall]), turned(wall)), true, 'with room round it');
    assert.equal(
      fits(room([wall, beside]), turned(wall)),
      false,
      'into the block beside it'
    );
  });
});
