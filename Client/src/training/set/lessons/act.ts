import { run } from 'arm/controller/run';
import type { Arm } from 'arm/controller/state';
import * as world from 'arm/controller/world';
import * as physics from 'arm/physics';
import { TICK } from 'arm/physics/constants';
import { NUMBERS } from 'arm/policy';

/** Lets the case go at once, as the policy's valve does. The rules arm's own vacuum takes 8 of the policy's ticks to fall, and nothing the policy reads changes in them. */
const release = ({ arm, id }: { arm: Arm; id: string }) => {
  physics.release({ world: arm.world, id });
  arm.drive = { ...arm.drive, joints: { ...arm.drive.joints, grip: 0 } };
  arm.goal = { ...arm.goal, grip: 0 };
  arm.holding = null;
  arm.step += 1;
};

/** Runs the rules arm for one of the policy's ticks, and says whether it let its case go. */
const act = (arm: Arm) => {
  const next = arm.plan?.instructions[arm.step];
  const placing = next?.do === 'place';

  if (placing) {
    release({ arm, id: next.case });
  }

  for (let step = 0; step < NUMBERS.steps; step += 1) {
    run(arm, TICK);
    world.step({ world: arm.world, drive: arm.drive });
  }

  return placing;
};

export { act };
