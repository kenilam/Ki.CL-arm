import { rest } from 'arm/controller/servo';
import { type Arm, boot } from 'arm/controller/state';
import * as model from 'arm/model/arm';
import { bearing, forward } from 'arm/model/kinematics';
import * as physics from 'arm/physics';
import type { Cell } from 'arm/training/set/cells';
import { built } from 'arm/training/set/reference';

/** A rules arm in `cell`'s world, at rest at the cell's joints as a training copy starts (D335), holding what the cell holds. */
const begin = (cell: Cell): Arm => {
  const { joints: values, holding } = cell.arm;
  const joints = model.joints({ values, grip: holding ? 1 : 0 });
  const arm = boot(cell.origin.arm);

  physics.free(arm.world);

  return {
    ...arm,
    world: built(cell),
    drive: rest(joints),
    goal: joints,
    setpoint: { at: forward(joints), facing: bearing(joints) },
    holding,
    handled: holding,
    state: 'running',
  };
};

export { begin };
