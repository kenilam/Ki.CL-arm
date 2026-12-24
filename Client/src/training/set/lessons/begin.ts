import { rest } from 'arm/controller/servo';
import { type Arm, boot } from 'arm/controller/state';
import * as model from 'arm/model/arm';
import { bearing, forward } from 'arm/model/kinematics';
import * as physics from 'arm/physics';
import { built } from 'arm/training/set/reference';

import type { Start } from './types';

/** A rules arm in `cell`'s world, holding what the cell holds: at rest at the cell's joints as a training copy starts (D335), or `moving` as the cell has it. */
const begin = ({ cell, moving }: Start): Arm => {
  const { joints: values, speeds, holding, drive } = cell.arm;
  const from = moving
    ? drive
    : rest(model.joints({ values, grip: holding ? 1 : 0 }));
  const { joints } = from;
  const arm = boot(cell.origin.arm);
  const world = built(cell);

  physics.free(arm.world);

  if (moving) {
    // The arm's own joints come first in `qvel`, a motor each.
    world.data.qvel.set(speeds);
  }

  return {
    ...arm,
    world,
    drive: from,
    goal: joints,
    setpoint: { at: forward(joints), facing: bearing(joints) },
    holding,
    handled: holding,
    state: 'running',
  };
};

export { begin };
