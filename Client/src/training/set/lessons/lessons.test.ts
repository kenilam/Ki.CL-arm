import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as physics from 'arm/physics';
import { floor, ONE_PALLET } from 'arm/presets';
import { CELLS } from 'arm/training/constants';
import { play } from 'arm/training/set/cells/play';

import { lesson } from './lesson';
import { turn } from './turn';

await physics.load();

test('the rules arm sets its case down from each near start, letting go once, in moves the policy could make (D418, D441)', () => {
  let queue: string[] = [];
  const cells = play({
    floor: floor({
      preset: ONE_PALLET,
      pick: (ids) => {
        queue = ids;

        return ids;
      },
    }),
    from: { floor: { preset: ONE_PALLET.id }, queue, build: 0 },
    seconds: 25,
    marks: [CELLS.far, CELLS.near],
  });
  const near = (from: number, to: number) => {
    return cells.filter(({ arm, difficulty: { distances } }) => {
      return (
        arm.holding !== null &&
        distances.spot !== null &&
        distances.spot > from &&
        distances.spot <= to
      );
    });
  };
  const starts = [
    near(0, 0.01),
    near(0.01, CELLS.near),
    near(CELLS.near, CELLS.far),
  ];

  starts.forEach((found, index) => {
    assert.ok(found.length > 0, `no cell at start ${index}`);
  });
  starts.flat().forEach((cell) => {
    const { verdict, reason, cut, steps: made } = lesson({ cell, moving: false });
    const released = made.filter(({ numbers }) => {
      return numbers.at(-1) === -2;
    });

    assert.equal(
      verdict,
      'done',
      `${cell.difficulty.distances.spot} m: ${reason}`
    );
    assert.equal(cut, false);
    assert.equal(released.length, 1);
  });
});

test('a case turns the least way to lie as its spot has it, a quarter where its sides are swapped', () => {
  const held = (size: [number, number, number]) => {
    return {
      id: 'case',
      at: { x: 0, y: 0, z: 0 },
      size,
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
    };
  };
  const spot = (yaw: number) => {
    return {
      at: { x: 0, y: 0, z: 0 },
      size: [0.4, 0.3, 0.3] as [number, number, number],
      yaw,
    };
  };
  const near = (value: number, expected: number) => {
    assert.ok(Math.abs(value - expected) < 1e-9, `${value}, not ${expected}`);
  };

  near(turn({ held: held([0.4, 0.3, 0.3]), spot: spot(Math.PI + 0.1) }), 0.1);
  near(turn({ held: held([0.4, 0.3, 0.3]), spot: spot(-0.1) }), -0.1);
  near(turn({ held: held([0.3, 0.3, 0.4]), spot: spot(Math.PI / 2) }), 0);
});
