import { adopt, type Arm, say } from 'arm/controller/state';

/** The instruction under way is done: on to the next, or to a plan that was waiting. */
const complete = (arm: Arm) => {
  if (!arm.plan) {
    return;
  }

  say(arm, {
    type: 'progress',
    arm: arm.id,
    revision: arm.plan.revision,
    step: arm.step,
  });
  arm.step += 1;
  arm.segment = null;
  arm.waited = 0;
  arm.stalled = 0;

  if (arm.pending) {
    const plan = arm.pending;

    arm.pending = null;

    // Kept back through a grip: what the arm holds has changed since it was checked, so it is checked again.
    if (plan.holding !== arm.holding) {
      return say(arm, {
        type: 'rejected',
        arm: arm.id,
        revision: plan.revision,
        reason: arm.holding ? `holding case ${arm.holding}` : 'holding nothing',
      });
    }

    return adopt(arm, plan);
  }

  if (arm.step >= arm.plan.instructions.length) {
    arm.state = 'idle';
    say(arm, { type: 'done', arm: arm.id, revision: arm.plan.revision });
  }
};

export { complete };
