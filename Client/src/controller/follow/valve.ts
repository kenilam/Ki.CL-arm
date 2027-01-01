import type { Arm } from 'arm/controller/state';
import * as physics from 'arm/physics';
import type { Carried } from 'arm/policy';

/** What the policy's valve did this tick, done in the arm's world (D274): a take grips the case the pad presses on, a release lets it go. */
const valve = ({
  arm,
  event,
  id,
}: {
  arm: Arm;
  event: Carried['event'];
  id: string;
}) => {
  if (event === 'take') {
    physics.grip({ world: arm.world, id });
    arm.holding = id;
    arm.handled = id;
  }

  if (event === 'release' && arm.holding) {
    physics.release({ world: arm.world, id: arm.holding });
    arm.holding = null;
  }
};

export { valve };
