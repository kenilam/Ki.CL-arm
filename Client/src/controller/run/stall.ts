import type { Instruction } from 'arm/protocol';
import { type Arm, say } from 'arm/controller/state';
import * as physics from 'arm/physics';

import { complete } from './complete';

/**
 * The joints stood still short of where a move ends for `STALL` (D179).
 * Going down onto the case it takes with the pad on it, the move ends
 * there and the grip takes the case where it is; anything else holds the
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

  arm.state = 'held';
  arm.cause = 'stall';
  say(arm, { type: 'held', arm: arm.id, cause: 'sensor', seen: ['stall'] });
};

export { stall };
