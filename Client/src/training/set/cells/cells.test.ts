import assert from 'node:assert/strict';
import { test } from 'node:test';

import { centre } from 'arm/grid/hex';
import { HEARS } from 'arm/hub/obstacles';
import * as physics from 'arm/physics';
import { NUMBERS } from 'arm/policy';
import { floor, ONE_PALLET } from 'arm/presets';

import { play } from './play';

await physics.load();

const [{ hex }] = ONE_PALLET.stations;
const { x, z } = centre(hex);

test('a rules floor played headless gives a cell each time an arm is given a new case, with the arm and its world as they stood, what moved by itself after and how hard it is (D303, D309)', () => {
  let queue: string[] = [];
  const built = floor({
    preset: ONE_PALLET,
    pick: (ids) => {
      queue = ids;

      return ids;
    },
  });
  const cells = play({
    floor: {
      ...built,
      obstacles: [
        {
          id: 'walker',
          shape: 'walker',
          min: { x: x - 0.25, y: 0, z: z + 3.25 },
          max: { x: x + 0.25, y: 1.75, z: z + 3.75 },
        },
      ],
    },
    from: { floor: { preset: ONE_PALLET.id }, queue, build: 0 },
    seconds: 25,
  });
  const [first] = cells;

  assert.ok(cells.length >= 2, `${cells.length} cells`);
  assert.equal(
    first.goal.stage,
    'case',
    'the arm leaves rest for its first case'
  );
  assert.equal(first.arm.holding, null);
  cells.forEach((cell, index) => {
    const { goal, world, arm, origin } = cell;
    const taken = world.cases.find(({ id }) => {
      return id === goal.case;
    });

    assert.notEqual(
      goal.case,
      cells[index - 1]?.goal.case,
      'each cell has a goal of its own'
    );
    assert.ok(origin.time > (cells[index - 1]?.origin.time ?? 0));
    assert.ok(
      goal.case === null || (taken && taken.mass > 0 && goal.spot),
      'the world holds the goal case, with its mass, and the job sets it down somewhere'
    );
    assert.equal(arm.joints.length, arm.speeds.length);
    assert.deepEqual(Object.keys(arm.drive.joints).toSorted(), [
      'elbow',
      'grip',
      'roll',
      'shoulder',
      'wrist',
      'yaw',
    ]);
    assert.ok(
      world.cases.every(({ velocity, spin }) => {
        return [velocity, spin].every(({ x, y, z }) => {
          return Number.isFinite(x + y + z);
        });
      })
    );
  });
  assert.ok(
    cells.every(({ moving }) => {
      return moving.length === NUMBERS.judge.progress.late / 0.032;
    }),
    "every cell has what moved for the whole of the judge's time"
  );
  assert.ok(
    cells.some(({ moving }) => {
      const walked = moving.flatMap(({ walkers }) => {
        return walkers.map(({ at }) => {
          return `${at.x},${at.z}`;
        });
      });

      return new Set(walked).size > 1;
    }),
    'the walker walks near an arm during a cell'
  );
  assert.ok(first.world.pallets.length > 0, 'the world holds the pallet');
  assert.deepEqual(
    first.difficulty.within,
    {
      cases: first.world.cases.length - 1,
      pallets: first.world.pallets.length,
      belts: first.world.belts.length,
      others: new Set(
        first.moving.flatMap(({ others }) => {
          return others.map(({ id }) => {
            return id;
          });
        })
      ).size,
      block: 0,
      post: 0,
      wall: 0,
      cone: 0,
    },
    "the copy's bodies by kind, the goal's case left out, and each of the other arms' cases that came into reach (D311, D312, D315)"
  );
  assert.ok(
    (first.difficulty.distances.case ?? 0) > 0 &&
      (first.difficulty.distances.spot ?? 0) > 0 &&
      first.difficulty.distances.rest === null,
    "the judge's distances for a case (D316)"
  );
  assert.equal(
    first.difficulty.rules.took,
    cells[1].origin.time - first.origin.time,
    'the rules arm took until it let go of the case, when its goal changed (D314)'
  );
  assert.ok(
    cells.some(({ difficulty: { walkers } }) => {
      return (
        walkers.passing === 1 &&
        walkers.nearest !== null &&
        walkers.nearest <= HEARS
      );
    }),
    'the walker came within reach, its nearest approach counted from the base (D313)'
  );
  assert.ok(
    first.world.cases.every(({ velocity }) => {
      return Math.hypot(velocity.x, velocity.y, velocity.z) < 0.01;
    }),
    'the pile stands still as the first job starts'
  );
});

test("a rest cell's time stops once the rules arm's plan ends with the pad at rest (D314, D316)", () => {
  const cells = play({
    floor: floor({
      preset: ONE_PALLET,
      pick: (ids) => {
        return ids.slice(-1);
      },
    }),
    from: { floor: { preset: ONE_PALLET.id }, queue: [], build: 0 },
    seconds: 15,
  });
  const [job, rest] = cells;

  assert.deepEqual(
    cells.map(({ goal }) => {
      return goal.stage;
    }),
    ['case', 'rest']
  );
  assert.equal(job.difficulty.rules.took, rest.origin.time - job.origin.time);
  assert.ok(
    (rest.difficulty.rules.took ?? 0) > 0,
    'the arm went back to rest with nothing left to do'
  );
  assert.ok(
    (rest.difficulty.distances.rest ?? 0) > 0 &&
      rest.difficulty.distances.case === null &&
      rest.difficulty.distances.spot === null
  );
  assert.equal(rest.difficulty.rules.stopped, false);
});
