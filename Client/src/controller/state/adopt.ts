import type { Plan } from 'arm/protocol';
import { bearing, forward } from 'arm/model/kinematics';
import * as physics from 'arm/physics';

import { say } from './say';
import { stopped } from './stopped';
import type { Arm } from './types';
import { working } from './working';

/** Takes `plan` as the one to run, from its first instruction; a protective stop not said yet is said first, and a wait for a walker ends with it (D188). */
const adopt = (arm: Arm, plan: Plan) => {
  stopped(arm);
  arm.plan = plan;
  arm.pending = null;
  arm.revision = plan.revision;
  arm.step = 0;
  arm.segment = null;

  // The policy leaves the pad wherever its job ended, so the rules' path starts from there.
  if (arm.following) {
    arm.following = null;
    arm.goal = arm.drive.joints;
    arm.setpoint = {
      at: forward(arm.goal),
      facing: bearing(arm.goal),
    };
  }

  arm.swept = 0;
  arm.waited = 0;
  arm.stalled = 0;
  arm.yielding = null;
  arm.opened.clear();
  arm.parting = new Set(
    physics
      .touches({ world: arm.world, target: working(arm) })
      .map(({ touched }) => {
        return touched;
      })
  );
  arm.state = plan.instructions.length ? 'running' : 'idle';
  say(arm, { type: 'loaded', arm: arm.id, revision: plan.revision });

  if (!plan.instructions.length) {
    say(arm, { type: 'done', arm: arm.id, revision: plan.revision });
  }
};

export { adopt };
