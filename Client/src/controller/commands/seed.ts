import type { Command } from 'arm/protocol';
import { bearing, forward } from 'arm/model/kinematics';
import { rest } from 'arm/controller/servo';
import type { Arm } from 'arm/controller/state';
import * as world from 'arm/controller/world';

// Only an arm with nothing under way: its plan's moves were made from where it stood.
const seed = (arm: Arm, received: Extract<Command, { type: 'seed' }>) => {
  if (arm.plan && arm.state === 'running') {
    return;
  }

  arm.drive = rest(received.joints);
  arm.goal = { ...received.joints, grip: received.holding ? 1 : 0 };
  arm.drive.joints.grip = arm.goal.grip;
  world.place({ world: arm.world, joints: received.joints });
  arm.holding = received.holding;
  arm.setpoint = {
    at: forward(received.joints),
    facing: bearing(received.joints),
  };
};

export { seed };
