import { rest } from 'arm/controller/servo';
import { type Arm, say } from 'arm/controller/state';
import * as physics from 'arm/physics';

// The emergency stop: brakes on where the joints are, and the plan is gone with it.
const stop = (arm: Arm) => {
  arm.state = 'stopped';
  arm.drive = rest(
    physics.joints({ world: arm.world, grip: arm.drive.joints.grip })
  );
  arm.plan = null;
  arm.pending = null;
  arm.stopping = null;
  arm.segment = null;
  arm.following = null;
  arm.swept = 0;
  say(arm, { type: 'stopped', arm: arm.id });
};

export { stop };
