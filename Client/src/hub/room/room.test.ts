import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { layout } from 'arm/grid/layout';
import type { Obstacle } from 'arm/protocol';
import { forward, HOME } from 'arm/model/kinematics';

import * as hex from 'arm/grid/hex';

import { bounds } from './bounds';
import { MARGIN } from './constants';
import { fits } from './fits';
import { moves } from './moves';
import { enclose } from './enclose';
import { turned } from './turned';
import { reach } from './reach';
import type { Room } from './types';

const FLOOR = { min: { x: -20, z: -20 }, max: { x: 20, z: 20 } };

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
      bounds: FLOOR,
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
          arm: 'a',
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
      bounds: FLOOR,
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

  test('turns an obstacle 45 degrees only where its turned outline fits', () => {
    const wall: Obstacle = {
      id: 'wall-1',
      shape: 'wall',
      min: { x: -1, y: 0, z: -0.1 },
      max: { x: 1, y: 1, z: 0.1 },
    };
    const room = (obstacles: Room['obstacles']): Room => {
      return { stations: [], lines: [], targets: [], obstacles, bounds: FLOOR };
    };
    const beside = {
      id: 'block-1',
      min: { x: -0.8, y: 0, z: 0.4 },
      max: { x: -0.2, y: 1, z: 1 },
    };
    const once = turned(wall);
    const around = enclose(once);

    assert.equal(once.yaw, Math.PI / 4);
    assert.deepEqual(
      once.min,
      wall.min,
      'turned about its centre, corners kept'
    );
    assert.ok(
      Math.abs(around.max.x - 1.1 / Math.SQRT2) < 1e-9,
      'the box round it'
    );
    assert.equal(
      fits(room([beside]), wall),
      true,
      'square, it clears the block'
    );
    assert.equal(
      fits(room([beside]), once),
      false,
      'turned, its end meets the block'
    );
    assert.equal(fits(room([]), once), true, 'with room round it');
    assert.equal(
      fits(room([beside]), turned(turned(turned(turned(once))))),
      false,
      'half a turn on, the other end does'
    );
  });

  test('sizes the floor from the setup, out to an obstacle past it with no margin', () => {
    const reach = hex.RADIUS + MARGIN;
    const stations = [{ hex: { q: 0, r: 0 } }];
    const far = box('far', 30, 31);

    assert.deepEqual(bounds({ stations, lines: [], obstacles: [] }), {
      min: { x: -reach, z: -reach },
      max: { x: reach, z: reach },
    });
    assert.deepEqual(bounds({ stations, lines: [], obstacles: [far] }), {
      min: { x: -reach, z: -reach },
      max: { x: 31, z: reach },
    });
  });
});
