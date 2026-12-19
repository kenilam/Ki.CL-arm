import { measure, type Goal, type Reading } from 'arm/policy';

import type { Difficulty } from 'arm/training/set/cells/types';

/** The judge's distances as the cell starts (D316): the pad to the goal's case and the case to its spot, or the pad to its rest point, null where they don't apply. */
const distances = ({
  reading,
  goal,
}: {
  reading: Reading;
  goal: Goal;
}): Difficulty['distances'] => {
  if (goal.case === null) {
    return {
      case: null,
      spot: null,
      rest: measure({ reading, goal, picked: false }),
    };
  }

  return {
    case: measure({ reading, goal, picked: false }),
    spot: measure({ reading, goal, picked: true }),
    rest: null,
  };
};

export { distances };
