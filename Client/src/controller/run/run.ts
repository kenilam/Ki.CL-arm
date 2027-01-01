import { solve } from 'arm/model/kinematics';
import { rejoin } from 'arm/controller/follow';
import { advance, ahead, begin, finished, pose } from 'arm/controller/motion';
import { servo, settled } from 'arm/controller/servo';
import type { Arm } from 'arm/controller/state';
import * as world from 'arm/controller/world';
import * as physics from 'arm/physics';
import { PASSING, STALL } from 'arm/controller/constants';

import { complete } from './complete';
import { follow } from './follow';
import { missed } from './missed';
import { stall } from './stall';

const GRIP = { pick: physics.grip, place: physics.release };

/** One running tick: the instruction under way moves the motors' path a step. */
const run = (arm: Arm, dt: number) => {
  const instruction = arm.plan?.instructions[arm.step];

  if (!instruction) {
    return;
  }

  switch (instruction.do) {
    case 'move':
      arm.segment ??= begin(arm.setpoint, instruction.to, instruction.ease, {
        speed: instruction.speed ?? Infinity,
        before: arm.swept,
        after: ahead(arm.plan?.instructions ?? [], arm.step),
      });
      arm.segment = advance(arm.segment, dt);
      arm.setpoint = pose(arm.segment);
      // A setpoint a hair out of reach keeps the last goal the arm could reach.
      arm.goal =
        solve(arm.setpoint.at, arm.goal.grip, arm.setpoint.facing) ?? arm.goal;
      arm.drive = servo(arm.drive, arm.goal, dt);

      // A swing into another swing passes through; anything else, the pad going down onto a case or up from one, is reached exactly and stood still at (D133).
      const next = arm.plan?.instructions[arm.step + 1];
      const passing =
        instruction.ease === 'swing' &&
        next?.do === 'move' &&
        next.ease === 'swing';

      const sent =
        finished(arm.segment) &&
        settled(arm.drive.joints, arm.goal, passing ? PASSING : undefined);

      // A waypoint passed through is the path's alone; where a move ends, the joints in the world have to be there too, and still.
      if (
        sent &&
        (passing ||
          (settled(
            physics.joints({ world: arm.world, grip: arm.drive.joints.grip }),
            arm.goal
          ) &&
            world.still(arm.world)))
      ) {
        arm.swept = passing ? arm.segment.before + arm.segment.length : 0;
        complete(arm);

        break;
      }

      arm.stalled = sent && world.still(arm.world) ? arm.stalled + dt : 0;

      if (arm.stalled >= STALL) {
        stall(arm, next);
      }

      break;
    case 'pick':
    case 'place':
      arm.goal = { ...arm.goal, grip: instruction.do === 'pick' ? 1 : 0 };
      arm.drive = servo(arm.drive, arm.goal, dt);

      if (settled(arm.drive.joints, arm.goal)) {
        // The vacuum takes only a case the pad presses on, as a cup needs a seal (D176).
        if (
          instruction.do === 'pick' &&
          !physics.pressing({ world: arm.world, target: instruction.case })
        ) {
          missed(arm);

          break;
        }

        arm.holding = instruction.do === 'pick' ? instruction.case : null;
        arm.handled = instruction.case;
        GRIP[instruction.do]({ world: arm.world, id: instruction.case });
        complete(arm);
      }

      break;
    case 'take':
    case 'set':
      follow(arm, instruction);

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
        // The joints held still at the gate, so the policy goes on from where they stand.
        arm.following &&= rejoin({
          following: arm.following,
          drive: arm.drive,
        });
        complete(arm);
      }
  }
};

export { run };
