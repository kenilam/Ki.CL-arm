import { mujoco } from './mujoco';
import type { World } from './types';

/**
 * Makes `world` one the planner tries poses in: a contact is found within
 * `margin` of the arm but pushes nothing apart until the geoms meet, and
 * only the arm meets anything. Cases, pallets and belts resting on each
 * other, and the floor, give no contacts to read.
 */
const probe = ({ world, margin }: { world: World; margin: number }) => {
  const { model, pad } = world;
  const root = model.body_rootid[pad];
  const floor = mujoco.mj_name2id(
    model,
    mujoco.mjtObj.mjOBJ_GEOM.value,
    'floor'
  );

  model.geom_margin.fill(margin);
  model.geom_gap.fill(margin);
  Array.from({ length: model.ngeom }, (_unused, geom) => {
    const arm = model.body_rootid[model.geom_bodyid[geom]] === root;

    model.geom_contype[geom] = arm ? 1 : 0;
    model.geom_conaffinity[geom] = arm || geom === floor ? 0 : 1;
  });
};

export { probe };
