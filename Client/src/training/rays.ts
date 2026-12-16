import { mujoco, type World } from 'arm/physics';

import { run } from 'arm/training/run';

import { GRID } from './constants';
import { HOMED } from './motors';

const GROUPS = [1, 1, 1, 1, 1, 1];

const named = ({ model }: World, geom: number) => {
  const { mjOBJ_BODY, mjOBJ_GEOM } = mujoco.mjtObj;
  const name = mujoco.mj_id2name(model, mjOBJ_GEOM.value, geom);

  // For a geom with no name, MuJoCo's WebAssembly build gives the first bytes of its memory rather than null.
  return mujoco.mj_name2id(model, mjOBJ_GEOM.value, name) === geom
    ? name
    : mujoco.mj_id2name(model, mjOBJ_BODY.value, model.geom_bodyid[geom]);
};

const rays = (world: World) => {
  run({ world, commands: [{ do: 'place', joints: HOMED }] });

  const geom = new mujoco.IntBuffer(1);
  const count = Math.round((2 * GRID.half) / GRID.step) + 1;
  const hits = Array.from({ length: count * count }, (_unused, index) => {
    const x = -GRID.half + (index % count) * GRID.step;
    const y = -GRID.half + Math.floor(index / count) * GRID.step;
    const distance = mujoco.mj_ray(
      world.model,
      world.data,
      [x, y, GRID.from],
      [0, 0, -1],
      GROUPS,
      true,
      -1,
      geom,
      null
    );
    const [hit] = geom.GetView();

    return hit < 0
      ? { hit: null, height: null }
      : { hit: named(world, hit), height: GRID.from - distance };
  });

  geom.delete();

  return { joints: HOMED, ...GRID, hits };
};

export { rays };
