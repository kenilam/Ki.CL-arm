import type { Box, Solids } from 'arm/protocol';

import { mujoco } from './mujoco';
import { stands } from './stands';
import { still } from './still';
import { stow } from './stow';
import type { World } from './types';
import { wake } from './wake';

/** How far a box reaches along each axis. */
const sizes = ({ min, max }: Box) => {
  return [max.x - min.x, max.y - min.y, max.z - min.z];
};

/**
 * Takes `solids` without building the world again when only where its
 * obstacles stand and which cases it has changed (D184): each obstacle's
 * body is moved there by hand, a case that's gone has its body parked, and
 * one that arrives wakes a parked body at its record. A case the world
 * already has stays where its physics has it, or, `placed`, stands at its
 * record, as in the planner's worlds. Says whether it could: anything else
 * changed, or too few bodies parked, needs the world built again.
 */
const take = ({
  world,
  solids,
  placed = false,
}: {
  world: World;
  solids: Solids;
  placed?: boolean;
}) => {
  const { obstacles, pallets, belts, cases } = solids;
  const { obstacles: built } = world.solids;
  const held = new Set(
    [...world.cases.values()].map(({ id }) => {
      return id;
    })
  );
  const listed = new Set(
    cases.map(({ id }) => {
      return id;
    })
  );
  const leaving = [...world.cases].filter(([, { id }]) => {
    return !listed.has(id);
  });
  const arriving = cases.filter(({ id }) => {
    return !held.has(id);
  });
  const fits =
    JSON.stringify([pallets, belts]) ===
      JSON.stringify([world.solids.pallets, world.solids.belts]) &&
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
    }) &&
    arriving.length <= world.parked.length + leaving.length;

  if (!fits) {
    return false;
  }

  const { model, data } = world;

  leaving.forEach(([geom]) => {
    return stow({ world, geom });
  });
  arriving.forEach((box) => {
    return wake({ world, box });
  });

  if (placed) {
    [...world.cases.values()].forEach(({ id, body }) => {
      const { min, max, yaw, propped } = cases.find((one) => {
        return one.id === id;
      })!;

      still({
        world,
        body,
        centre: {
          x: (min.x + max.x) / 2,
          y: (min.y + max.y) / 2,
          z: (min.z + max.z) / 2,
        },
        yaw,
        quaternion: propped?.quaternion,
      });
    });
  }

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

export { take };
