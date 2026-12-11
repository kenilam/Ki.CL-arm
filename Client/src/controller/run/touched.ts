import type { Arm } from 'arm/controller/state';
import type * as physics from 'arm/physics';

import { protect } from './protect';

/** Stops the arm at a contact, naming the obstacles it touched. */
const touched = (arm: Arm, met: ReturnType<typeof physics.touches>) => {
  protect(arm, 'contact', [
    'contact',
    ...new Set(
      met.flatMap(({ obstacle }) => {
        return obstacle === null ? [] : [obstacle];
      })
    ),
  ]);
};

export { touched };
