import { solve } from 'arm/model/kinematics';
import { advance, begin, finished, pose } from 'arm/controller/motion';
import { servo, settled } from 'arm/controller/servo';
import type { Arm } from 'arm/controller/state';
import { PASSING, SCAN } from 'arm/controller/constants';

import { complete } from './complete';
import { watch } from './watch';

/** One running tick: the instruction under way moves the joints a step, then the sensors are read. */
const run = (arm: Arm, dt: number) => {
  const instruction = arm.plan?.instructions[arm.step];

  if (!instruction) {
    return;
  }

  switch (instruction.do) {
    case 'move':
      arm.segment ??= begin(arm.setpoint, instruction.to, instruction.ease);
      arm.segment = advance(arm.segment, dt);
      arm.setpoint = pose(arm.segment);
      // A setpoint a hair out of reach keeps the last goal the arm could reach.
      arm.goal =
        solve(arm.setpoint.at, arm.goal.grip, arm.setpoint.facing) ?? arm.goal;
      arm.drive = servo(arm.drive, arm.goal, dt);

      // A swing into another move passes through; anything else is reached exactly.
      if (
        finished(arm.segment) &&
        settled(
          arm.drive.joints,
          arm.goal,
          instruction.ease === 'swing' &&
            arm.plan?.instructions[arm.step + 1]?.do === 'move'
            ? PASSING
            : undefined
        )
      ) {
        complete(arm);
      }

      break;
    case 'pick':
    case 'place':
      arm.goal = { ...arm.goal, grip: instruction.do === 'pick' ? 1 : 0 };
      arm.drive = servo(arm.drive, arm.goal, dt);

      if (settled(arm.drive.joints, arm.goal)) {
        arm.holding = instruction.do === 'pick' ? instruction.case : null;
        complete(arm);
      }

      break;
    case 'wait':
      arm.drive = servo(arm.drive, arm.goal, dt);
      arm.waited += dt;

      if (arm.waited >= instruction.seconds) {
        complete(arm);
      }

      break;
    case 'gate':
      arm.drive = servo(arm.drive, arm.goal, dt);

      if (arm.opened.has(instruction.id)) {
        complete(arm);
      }
  }

  arm.scanned += dt;

  if (arm.scanned >= SCAN) {
    arm.scanned = 0;
    watch(arm);
  }
};

export { run };
