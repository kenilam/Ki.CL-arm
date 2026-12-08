import { rest } from 'arm/controller/servo';
import { type Arm, say } from 'arm/controller/state';

// The emergency stop: brakes on, motors off, and the plan is gone with it.
const stop = (arm: Arm) => {
  arm.state = 'stopped';
  arm.drive = rest(arm.drive.joints);
  arm.plan = null;
  arm.pending = null;
  arm.segment = null;
  arm.swept = 0;
  say(arm, { type: 'stopped', arm: arm.id });
};

export { stop };
