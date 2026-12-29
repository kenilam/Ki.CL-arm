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

/** The cells that start a job, one each time an arm is given a new case or rest. */
const starts = (cells: ReturnType<typeof play>) => {
  return cells.filter(({ origin, job }) => {
    return origin.time === job.start;
  });
};

test('a rules floor played headless gives a cell each time an arm is given a new case, with the arm and its world as they stood, what moved by itself after and how hard it is (D303, D309)', () => {
  let queue: string[] = [];
  const built = floor({
    preset: ONE_PALLET,
    pick: (ids) => {
      queue = ids;

      return ids;
    },
  });
  const all = play({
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
    marks: [],
  });
  const cells = starts(all);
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
    all.every(({ moving }) => {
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
  const all = play({
    floor: floor({
      preset: ONE_PALLET,
      pick: (ids) => {
        return ids.slice(-1);
      },
    }),
    from: { floor: { preset: ONE_PALLET.id }, queue: [], build: 0 },
    seconds: 15,
    marks: [],
  });
  const cells = starts(all);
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

test('a job gives a cell at the start of each kind of move toward its goal, its steps counted from its end, and a cell after the pick holds the case and where the pad took it (D376, D382)', () => {
  const all = play({
    floor: floor({
      preset: ONE_PALLET,
      pick: (ids) => {
        return ids.slice(-1);
      },
    }),
    from: { floor: { preset: ONE_PALLET.id }, queue: [], build: 0 },
    seconds: 15,
    marks: [],
  });
  const [first] = all;
  const job = all.filter(({ job: { start } }) => {
    return start === first.job.start;
  });
  const last = job.at(-1)!;
  const at = first.world.cases.find(({ id }) => {
    return id === first.goal.case;
  })!.at;

  assert.ok(job.length > 4, `${job.length} cells in the job`);
  assert.equal(first.origin.time, first.job.start);
  assert.deepEqual(
    job.map(({ job: { step } }) => {
      return step;
    }),
    job.map((_, index) => {
      return job.length - index;
    })
  );
  job.forEach(({ goal, arm, picked }) => {
    assert.equal(goal.case, first.goal.case);
    assert.equal(arm.holding === null, picked === null);
  });
  assert.equal(last.goal.stage, 'carrying');
  assert.equal(last.arm.holding, first.goal.case);
  assert.ok(
    Math.hypot(
      last.picked!.x - at.x,
      last.picked!.y - at.y,
      last.picked!.z - at.z
    ) < 0.01,
    'the case was picked where it stood as the job started'
  );
});

test("a case job gives three more cells near its set-down, as the carried case comes within each mark of its spot and as the rules arm's place begins, the place its step 1 (D418)", () => {
  const marks = [0.3, 0.05];
  const one = (given: number[]) => {
    const all = play({
      floor: floor({
        preset: ONE_PALLET,
        pick: (ids) => {
          return ids.slice(-1);
        },
      }),
      from: { floor: { preset: ONE_PALLET.id }, queue: [], build: 0 },
      seconds: 15,
      marks: given,
    });

    return all.filter(({ job: { start } }) => {
      return start === all[0].job.start;
    });
  };
  const without = one([]);
  const job = one(marks);
  const [far, near, place] = job.slice(-3);

  assert.equal(job.length, without.length + marks.length);
  assert.deepEqual(
    job.slice(-4).map(({ job: { step } }) => {
      return step;
    }),
    [4, 3, 2, 1]
  );
  assert.equal(job.at(-4)!.origin.time, without.at(-2)!.origin.time);
  assert.equal(place.origin.time, without.at(-1)!.origin.time);
  [far, near, place].forEach(({ arm, goal, difficulty }, index) => {
    assert.equal(arm.holding, goal.case);
    assert.ok(
      difficulty.distances.spot! <= [...marks, marks[1]][index],
      `${difficulty.distances.spot} m from its spot`
    );
  });
  assert.ok(far.difficulty.distances.spot! > marks[1]);
  assert.ok(
    place.difficulty.distances.spot! < NUMBERS.judge.drift.distance,
    `the place starts ${place.difficulty.distances.spot} m from the spot`
  );
});
