import * as physics from 'arm/physics';
import type { Solids } from 'arm/protocol';
import { names } from 'arm/training/set/stock';

/** The bodies of `world`, built from `solids`, named by kind as a set's index names them, with the case each case body holds, so Python reads its copies as it reads a set's (D344). */
const named = ({ solids, world }: { solids: Solids; world: physics.World }) => {
  const { mujoco } = physics;

  return {
    names: names({
      cases: world.cases.size + world.parked.length,
      pallets: solids.pallets.length,
      belts: solids.belts.length,
      boxes: 0,
      cones: [],
      spares: 0,
      walkers: 0,
    }),
    labels: Object.fromEntries(
      [...world.cases.values()].map(({ id, body }) => {
        return [
          mujoco.mj_id2name(world.model, mujoco.mjtObj.mjOBJ_BODY.value, body),
          id,
        ];
      })
    ),
  };
};

export { named };
