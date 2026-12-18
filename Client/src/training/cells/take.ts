import type { Goal } from 'arm/policy';
import type { Thread } from 'arm/station/serve';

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
  const { joints, speeds, vacuum, holding } = link.read(goal.case);

  if (!saved) {
    throw new Error(`The arm ${origin.arm} saved no world`);
  }

  return {
    origin,
    arm: { joints, speeds, vacuum, holding, drive },
    world: world(saved),
    goal,
    moving: [],
  };
};

export { take };
