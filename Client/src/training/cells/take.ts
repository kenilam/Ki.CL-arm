import type { Goal } from 'arm/policy';
import type { Thread } from 'arm/station/serve';

import { distances, within } from './difficulty';
import type { Cell } from './types';
import { world } from './world';

/** The cell for `goal`, which `thread`'s station has just given its arm, taken from the arm as it stands (D303). */
const take = ({
  thread: { link },
  goal,
  origin,
}: {
  thread: Thread;
  goal: Goal;
  origin: Cell['origin'];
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
