import type { Box, Solids } from 'arm/protocol';

import { mujoco } from './mujoco';
import { stands } from './stands';
import type { World } from './types';

/** How far a box reaches along each axis. */
const sizes = ({ min, max }: Box) => {
  return [max.x - min.x, max.y - min.y, max.z - min.z];
};

/**
 * Takes `solids` without building the world again when they differ from
 * what it was built from only in where its obstacles stand and how they're
 * turned: each obstacle's body is moved there by hand, so a drag builds
 * nothing (D184). Says whether it could; an obstacle added, removed or
 * resized, or any other change, needs the world built again.
 */
const shift = ({ world, solids }: { world: World; solids: Solids }) => {
  const { obstacles, ...rest } = solids;
  const { obstacles: built, ...was } = world.solids;
  const fits =
    JSON.stringify(rest) === JSON.stringify(was) &&
    obstacles.length === built.length &&
    obstacles.every((one, index) => {
      const old = built[index];

      return (
        one.id === old.id &&
        one.shape === old.shape &&
        sizes(one).every((size, axis) => {
          return Math.abs(size - sizes(old)[axis]) < 1e-9;
        })
      );
    });

  if (!fits) {
    return false;
  }

  const { model, data } = world;

  obstacles.forEach((one, index) => {
    const { pos, quat } = stands(one);
    const mocap =
      model.body_mocapid[
        mujoco.mj_name2id(
          model,
          mujoco.mjtObj.mjOBJ_BODY.value,
          `obstacle-${index}`
        )
      ];

    data.mocap_pos.set(pos, mocap * 3);
    data.mocap_quat.set(quat, mocap * 4);
  });
  world.solids = solids;
  mujoco.mj_forward(model, data);

  return true;
};

export { shift };
