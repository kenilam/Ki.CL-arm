import type { Plan } from 'arm/protocol';
import { adopt, type Arm, gripping, say } from 'arm/controller/state';

/**
 * Takes a plan from the hub, or says why not. A plan that arrives mid-grip
 * waits for the grip to settle; one that arrives during an operator's hold
 * is taken but stays held, while a sensor's hold ends with a new plan.
 */
const load = (arm: Arm, plan: Plan) => {
  const refuse = (reason: string) => {
    return say(arm, {
      type: 'rejected',
      arm: arm.id,
      revision: plan.revision,
      reason,
    });
  };
  const latest = arm.pending?.revision ?? arm.revision;

  if (plan.arm !== arm.id) {
    return refuse(`addressed to ${plan.arm}`);
  }

  if (arm.state === 'stopped') {
    return refuse('stopped: reset first');
  }

  if (plan.revision <= latest) {
    return refuse(`revision - ${plan.revision}, latest - ${latest}`);
  }

  if (plan.holding !== arm.holding) {
    return refuse(
      arm.holding ? `holding case ${arm.holding}` : 'holding nothing'
    );
  }

  if (gripping(arm)) {
    arm.pending = plan;

    return;
  }

  const paused = arm.state === 'held' && arm.cause === 'command';

  adopt(arm, plan);

  if (paused && arm.state === 'running') {
    arm.state = 'held';
  }
};

export { load };
