import type { Goal } from 'arm/policy';
import type { Point } from 'arm/protocol';
import type { Thread } from 'arm/station/serve';

import { distances, within } from './difficulty';
import type { Cell } from './types';
import { world } from './world';

/** A cell of the job toward `goal` that started at floor time `start`, taken from `thread`'s arm as it stands (D303, D376), its step counted once the job ends. */
const take = ({
  thread: { link },
  goal,
  origin,
  start,
  picked,
}: {
  thread: Thread;
  goal: Goal;
  origin: Cell['origin'];
  start: number;
  picked: Point | null;
}): Cell => {
  const { drive, world: saved } = link.save({ worlds: true });
  const reading = link.read(goal.case);
  const { joints, speeds, vacuum, holding } = reading;

  if (!saved) {
    throw new Error(`The arm ${origin.arm} saved no world`);
  }

  const around = world(saved);

  return {
    origin,
    job: { start, step: 0 },
    picked,
    arm: { joints, speeds, vacuum, holding, drive },
    world: around,
    goal,
    moving: [],
    difficulty: {
      within: within({ world: around, goal }),
      walkers: { passing: 0, nearest: null },
      distances: distances({ reading, goal }),
      rules: { took: null, stopped: false },
    },
  };
};

export { take };
