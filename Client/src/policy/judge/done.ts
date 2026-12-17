import { NUMBERS } from 'arm/policy/numbers';

import type { Given } from './types';
import type { weigh } from './weigh';

const { drift, shift, clear } = NUMBERS.judge;

/** Whether something moved less than a tick's shift: still, for the pad, resting, for a case. */
const still = (moved: { distance: number; turn: number } | null) => {
  return (
    !!moved && moved.distance <= shift.distance && moved.turn <= shift.turn
  );
};

/**
 * Whether the job is done (D250, D275): back at rest, the pad within 1 cm
 * and 2° of its rest pose, a half turn of roll the same, and still (D295);
 * or the case gripped once, let go with the valve shut, resting within 1 cm
 * and 2° of its spot, and the pad 5 cm clear of it (D294).
 */
const done = ({
  given: { reading, goal, open },
  weighed: { picked, spot, resting, clear: away, rest, still: pad },
}: {
  given: Given;
  weighed: ReturnType<typeof weigh>;
}) => {
  if (goal.case === null) {
    return (
      rest.distance <= drift.distance &&
      rest.normal <= drift.turn &&
      rest.across <= drift.turn &&
      still(pad)
    );
  }

  return (
    picked !== null &&
    reading.holding === null &&
    !open &&
    !!spot &&
    spot.distance <= drift.distance &&
    spot.askew <= drift.turn &&
    still(resting) &&
    away !== null &&
    away >= clear
  );
};

export { done };
