import * as physics from 'arm/physics';
import type { Cell } from 'arm/training/set/cells';

import { speeds } from './speeds';

const most = (counts: number[]) => {
  return Math.max(0, ...counts);
};

const built = ({
  world: { obstacles, pallets, belts, cases },
  moving,
  arm,
}: Cell) => {
  const world = physics.build({
    solids: {
      obstacles,
      pallets,
      belts,
      cases: cases.map(({ id, size: [x, y, z], at, quaternion, mass }) => {
        return {
          id,
          mass,
          min: { x: at.x - x / 2, y: at.y - y / 2, z: at.z - z / 2 },
          max: { x: at.x + x / 2, y: at.y + y / 2, z: at.z + z / 2 },
          propped: { size: [x, y, z] as [number, number, number], quaternion },
        };
      }),
    },
    from: null,
    pool: cases.length,
    spares: most(
      moving.map(({ others }) => {
        return others.length;
      })
    ),
    walkers: most(
      moving.map(({ walkers }) => {
        return walkers.length;
      })
    ),
  });
  const { model, data } = world;

  data.qpos.set(arm.joints);
  data.ctrl.set(arm.joints);
  physics.mujoco.mj_forward(model, data);
  speeds({ world, cases });

  if (arm.holding) {
    physics.grip({ world, id: arm.holding });
  }

  physics.mujoco.mj_forward(model, data);

  return world;
};

export { built };
