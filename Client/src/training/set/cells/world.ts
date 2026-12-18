import * as physics from 'arm/physics';
import { FREE } from 'arm/physics/constants';
import type { Point } from 'arm/protocol';

import type { Cell } from './types';

// MuJoCo is z up: its x, y and z are the arm's z, x and y.
const turned = ([x, y, z]: number[]): Point => {
  return { x: y, y: z, z: x };
};

/** What stands round the arm in the world `saved` holds, each case where it is and as it moves (D303). */
const world = (saved: physics.Saved): Cell['world'] => {
  const made = physics.restore(saved);
  const { model, data, solids } = made;
  const bodies = [...made.cases.values()];
  const cases = physics.placements(made).map((placement, index) => {
    const { body } = bodies[index];
    const dof = model.jnt_dofadr[model.body_jntadr[body]];
    const [vx, vy, vz, ...local] = data.qvel.subarray(dof, dof + FREE.qvel);
    const axes = data.xmat.subarray(body * 9, body * 9 + 9);
    // A free body's spin is kept about its own axes, so it's turned into the world's.
    const spin = [0, 3, 6].map((row) => {
      return local.reduce((sum, value, column) => {
        return sum + axes[row + column] * value;
      }, 0);
    });

    return {
      ...placement,
      mass: model.body_mass[body],
      velocity: turned([vx, vy, vz]),
      spin: turned(spin),
    };
  });

  physics.free(made);

  return {
    obstacles: solids.obstacles,
    pallets: solids.pallets,
    belts: solids.belts,
    cases,
  };
};

export { world };
