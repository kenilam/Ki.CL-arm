import { CLEAR } from 'arm/controller/constants';
import { type Arm, say } from 'arm/controller/state';
import { TICK } from 'arm/physics/constants';

/** An arm that stopped for a walker says it may move again once its stop is said and its sensors have read clear of walkers for `CLEAR` (D188). */
const yielded = (arm: Arm) => {
  if (arm.yielding === null) {
    return;
  }

  const seen = arm.sight.some(({ seen }) => {
    return seen.some((id) => {
      return arm.world.walking.has(id);
    });
  });

  arm.yielding = seen ? 0 : arm.yielding + TICK;

  if (arm.stopping || arm.yielding < CLEAR) {
    return;
  }

  arm.yielding = null;
  say(arm, { type: 'resumed', arm: arm.id });
};

export { yielded };
