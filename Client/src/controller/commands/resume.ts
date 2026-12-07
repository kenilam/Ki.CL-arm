import { type Arm, say } from 'arm/controller/state';

const resume = (arm: Arm) => {
  if (arm.state !== 'held') {
    return;
  }

  arm.state =
    arm.plan && arm.step < arm.plan.instructions.length ? 'running' : 'idle';
  say(arm, { type: 'resumed', arm: arm.id });
};

export { resume };
