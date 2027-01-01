import { say } from './say';
import type { Arm } from './types';

/** Says why a protective stop held the arm (D176). */
const stopped = (arm: Arm) => {
  if (!arm.stopping) {
    return;
  }

  say(arm, {
    type: 'held',
    arm: arm.id,
    cause: 'sensor',
    seen: arm.stopping,
    holding: arm.holding,
  });
  arm.stopping = null;
};

export { stopped };
