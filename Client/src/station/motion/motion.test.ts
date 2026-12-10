import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { Box } from 'arm/protocol';
import { forward, HOME } from 'arm/model/kinematics';
import { cell, WORLD } from 'arm/station/fixture';
import { transfer } from 'arm/station/motion';
import { extent } from 'arm/station/world';
import * as physics from 'arm/physics';

await physics.load();

const REST = forward(HOME);

const CASES = Object.values(WORLD.cases).map((one) => {
  return { id: one.id, ...extent(one) };
});

/** What a move is checked against: the fixture's cases but `except`, and `obstacles`, with a scratch world holding both. */
const round = ({
  obstacles = [],
  except,
}: {
  obstacles?: Box[];
  except?: string;
}) => {
  return {
    scratch: cell({ cases: WORLD.cases, obstacles }).scratch,
    obstacles,
    cases: Object.values(WORLD.cases).filter(({ id }) => {
      return id !== except;
    }),
  };
};

const HIGHEST = Math.max(
  ...CASES.map(({ max }) => {
    return max.y;
  })
);

const ABOVE_PALLET = { x: -1.1, y: 1.6, z: -0.76 };

const ABOVE_BUFFER = { x: 0, y: 1.4, z: 1.512 };

describe('motion', () => {
  test('from rest, the pad reaches down onto a case on top of the pile', () => {
    const box = extent(WORLD.cases['2-1-0']);
    const top = { ...WORLD.cases['2-1-0'].at, y: box.max.y };
    const result = transfer(
      REST,
      top,
      [0, 0],
      undefined,
      round({ except: '2-1-0' }),
      HIGHEST,
      { rise: false, fall: true }
    );

    assert.ok('waypoints' in result);
    assert.deepEqual(result.waypoints.at(-1)?.target, top);
  });

  test('walled in on both sides, the move is blocked and names both walls', () => {
    const walls: Box[] = [
      {
        id: 'left',
        min: { x: -3, y: 0, z: -0.05 },
        max: { x: -0.6, y: 3, z: 0.05 },
      },
      {
        id: 'right',
        min: { x: 0.6, y: 0, z: -0.05 },
        max: { x: 3, y: 3, z: 0.05 },
      },
    ];
    const ends = { rise: false, fall: false };
    const both = transfer(
      REST,
      ABOVE_PALLET,
      [0, 0],
      undefined,
      round({ obstacles: walls }),
      HIGHEST,
      ends
    );
    const one = transfer(
      REST,
      ABOVE_PALLET,
      [0, 0],
      undefined,
      round({ obstacles: walls.slice(0, 1) }),
      HIGHEST,
      ends
    );

    assert.ok('blocked' in both);
    assert.deepEqual(both.blocked(), ['left', 'right']);
    assert.ok('waypoints' in one);
  });

  test('walled in close, touching one wall at rest, the move names both walls, since neither alone blocks it', () => {
    const walls: Box[] = [
      {
        id: 'left',
        min: { x: -3, y: 0, z: -0.05 },
        max: { x: -0.3, y: 3, z: 0.05 },
      },
      {
        id: 'right',
        min: { x: 0.3, y: 0, z: -0.05 },
        max: { x: 3, y: 3, z: 0.05 },
      },
    ];
    const ends = { rise: false, fall: false };
    const both = transfer(
      REST,
      ABOVE_PALLET,
      [0, 0],
      undefined,
      round({ obstacles: walls }),
      HIGHEST,
      ends
    );
    const each = walls.map((wall) => {
      return transfer(
        REST,
        ABOVE_PALLET,
        [0, 0],
        undefined,
        round({ obstacles: [wall] }),
        HIGHEST,
        ends
      );
    });

    assert.ok(
      each.every((one) => {
        return 'blocked' in one;
      }),
      'each wall blocks the move by itself'
    );
    assert.ok('blocked' in both);
    assert.deepEqual(both.blocked(), ['left', 'right']);
  });

  test('a wall that alone blocks the move is named without another it meets', () => {
    const walls: Box[] = [
      {
        id: 'left',
        min: { x: -3, y: 0, z: -0.05 },
        max: { x: -0.45, y: 3, z: 0.05 },
      },
      {
        id: 'right',
        min: { x: 0.45, y: 0, z: -0.05 },
        max: { x: 3, y: 3, z: 0.05 },
      },
    ];
    const both = transfer(
      REST,
      ABOVE_PALLET,
      [0, 0],
      undefined,
      round({ obstacles: walls }),
      HIGHEST,
      { rise: false, fall: false }
    );

    assert.ok('blocked' in both);
    assert.deepEqual(both.blocked(), ['left']);
  });

  test('a swing that the short way round is blocked goes the long way', () => {
    const pillar: Box = {
      id: 'pillar',
      min: { x: -0.75, y: 0, z: 0.25 },
      max: { x: -0.55, y: 3, z: 0.45 },
    };
    const ends = { rise: false, fall: false };
    const farSide = (obstacles: Box[]) => {
      const result = transfer(
        ABOVE_PALLET,
        ABOVE_BUFFER,
        [0, 0],
        undefined,
        round({ obstacles }),
        HIGHEST,
        ends
      );

      assert.ok('waypoints' in result);

      return result.waypoints.some(({ target }) => {
        return target.x > 0.5;
      });
    };

    assert.equal(farSide([]), false);
    assert.equal(farSide([pillar]), true);
  });
});
