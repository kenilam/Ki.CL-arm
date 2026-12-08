import type { Command } from 'arm/protocol';
import { bearing, forward } from 'arm/model/kinematics';
import { rest } from 'arm/controller/servo';
import { type Arm, say } from 'arm/controller/state';

import { load } from './load';

const command = (arm: Arm, received: Command) => {
  if (received.arm !== arm.id) {
    return;
  }

  switch (received.type) {
    case 'load':
      return load(arm, received.plan);
    case 'hold':
      if (arm.state === 'running') {
        arm.state = 'held';
        arm.cause = 'command';
        say(arm, { type: 'held', arm: arm.id, cause: 'command', seen: [] });
      }

      return;
    case 'resume':
      if (arm.state === 'held') {
        arm.state =
          arm.plan && arm.step < arm.plan.instructions.length
            ? 'running'
            : 'idle';
        say(arm, { type: 'resumed', arm: arm.id });
      }

      return;
    case 'stop':
      // The emergency stop: brakes on, motors off, and the plan is gone with it.
      arm.state = 'stopped';
      arm.drive = rest(arm.drive.joints);
      arm.plan = null;
      arm.pending = null;
      arm.segment = null;
      arm.swept = 0;
      say(arm, { type: 'stopped', arm: arm.id });

      return;
    case 'reset':
      if (arm.state === 'stopped') {
        arm.state = 'idle';
        say(arm, { type: 'reset', arm: arm.id });
      }

      return;
    case 'open':
      arm.opened.add(received.gate);

      return;
    case 'seed':
      // Only an arm with nothing under way: its plan's moves were made from where it stood.
      if (arm.plan && arm.state === 'running') {
        return;
      }

      arm.drive = rest(received.joints);
      arm.goal = { ...received.joints, grip: received.holding ? 1 : 0 };
      arm.drive.joints.grip = arm.goal.grip;
      arm.holding = received.holding;
      arm.setpoint = {
        at: forward(received.joints),
        facing: bearing(received.joints),
      };
  }
};

export { command };
