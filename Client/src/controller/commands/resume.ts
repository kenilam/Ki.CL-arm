import { rejoin } from 'arm/controller/follow';
import { type Arm, say } from 'arm/controller/state';

const resume = (arm: Arm) => {
  if (arm.state !== 'held') {
    return;
  }

  arm.following &&= rejoin({ following: arm.following, drive: arm.drive });
  arm.state =
    arm.plan && arm.step < arm.plan.instructions.length ? 'running' : 'idle';
  say(arm, { type: 'resumed', arm: arm.id });
};

export { resume };
