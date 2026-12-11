import type { Instruction } from 'arm/protocol';
import type { Arm } from 'arm/controller/state';
import * as physics from 'arm/physics';

import { complete } from './complete';
import { protect } from './protect';

/**
 * The joints stood still short of where a move ends for `STALL` (D179).
 * Going down onto the case it takes with the pad on it, the move ends
 * there and the grip takes the case where it is; anything else stops the
 * arm for its station to answer.
 */
const stall = (arm: Arm, next: Instruction | undefined) => {
  arm.stalled = 0;

  if (
    next?.do === 'pick' &&
    physics.pressing({ world: arm.world, target: next.case })
  ) {
    arm.swept = 0;
    complete(arm);

    return;
  }

  protect(arm, 'stall', ['stall']);
};

export { stall };
