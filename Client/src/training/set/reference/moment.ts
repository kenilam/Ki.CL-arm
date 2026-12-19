import { look } from 'arm/controller/world';
import * as physics from 'arm/physics';
import type { Cell } from 'arm/training/set/cells';

import { label } from './label';

// MuJoCo is z up: its x, y and z are the arm's z, x and y, for a turn's axis as for a point.
const stands = (position: ArrayLike<number>, quaternion: ArrayLike<number>) => {
  const [z, x, y] = Array.from(position);
  const [w, qz, qx, qy] = Array.from(quaternion);

  return { at: { x, y, z }, quaternion: { x: qx, y: qy, z: qz, w } };
};

const moment = ({
  world,
  cell,
  at,
}: {
  world: physics.World;
  cell: Cell;
  at: number;
}) => {
  const { model, data, obstacles, spares, shown, walkers, walking } = world;
  const body = (geom: number) => {
    const index = model.geom_bodyid[geom];

    return stands(
      data.xpos.subarray(index * 3, index * 3 + 3),
      data.xquat.subarray(index * 4, index * 4 + 4)
    );
  };

  return {
    at,
    joints: Array.from(data.qpos.subarray(0, model.nu)),
    cases: physics.placements(world).map(({ id, at: place, quaternion }) => {
      return { id, at: place, quaternion };
    }),
    obstacles: [...obstacles]
      .filter(([geom]) => {
        return !walkers.some((one) => {
          return one.geom === geom;
        });
      })
      .map(([geom, id]) => {
        return { id, ...body(geom) };
      }),
    spares: [...shown].map(([id, index]) => {
      return { id, ...body(spares[index].geom) };
    }),
    walkers: [...walking].map(([id, { index }]) => {
      return { id, ...body(walkers[index].geom) };
    }),
    heights: physics.heights(world).map(({ geom, height }) => {
      return geom < 0 ? null : { hit: label({ world, cell, geom }), height };
    }),
    sensors: look(world).map(({ distances, seen }) => {
      return { distances, seen };
    }),
  };
};

export { moment };
