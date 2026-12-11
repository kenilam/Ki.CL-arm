import type { Arm } from 'arm/controller/state';

import { protect } from './protect';

/** Anything the sensors last saw that the plan didn't know of stops the arm. */
const watch = (arm: Arm) => {
  const known = new Set(arm.plan?.known);
  const seen = new Set(
    arm.sight.flatMap(({ seen }) => {
      return seen.filter((id) => {
        return !known.has(id);
      });
    })
  );

  if (seen.size) {
    protect(arm, 'sensor', [...seen]);
  }
};

export { watch };
