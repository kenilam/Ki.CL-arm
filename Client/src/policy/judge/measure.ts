import { NUMBERS } from 'arm/policy/numbers';
import { distance } from 'arm/policy/vectors';

import { near } from './box';
import type { Given } from './types';

/** How far the job has to go (D262, D275): to rest, the pad to its rest point; before the grip, the pad to the goal's case; after it, the case's centre to its spot. Nothing to measure, as with the goal's case gone, is null. */
const measure = ({
  reading: { pad, goal: placed },
  goal,
  picked,
}: Pick<Given, 'reading' | 'goal'> & { picked: boolean }) => {
  if (goal.case === null) {
    return distance(pad.at, NUMBERS.rest.at);
  }

  if (!placed) {
    return null;
  }

  if (!picked) {
    return near(pad.at, placed);
  }

  return goal.spot ? distance(placed.at, goal.spot.at) : null;
};

export { measure };
