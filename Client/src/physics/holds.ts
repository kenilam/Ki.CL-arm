import type { Point } from 'arm/protocol';

import { arrange } from './arrange';
import { DRIFT, FREE, TICK } from './constants';
import { mujoco } from './mujoco';
import type { World } from './types';

/**
 * Whether `cases`, stood where they are in `world` at rest and let go, each
 * stay within `DRIFT` of it for `seconds`. Every other case is out of the way.
 */
const holds = ({
  world,
  cases,
  seconds,
}: {
  world: World;
  cases: { id: string; at: Point; yaw: number }[];
  seconds: number;
}) => {
  const { model, data } = world;
  const listed = new Set(
    cases.map(({ id }) => {
      return id;
    })
  );
  const at = [...world.cases.values()].flatMap(({ id, body }) => {
    return listed.has(id) ? [model.jnt_qposadr[model.body_jntadr[body]]] : [];
  });
  const pose = (start: number): number[] => {
    return Array.from(data.qpos.subarray(start, start + FREE.qpos));
  };

  mujoco.mj_resetData(model, data);
  arrange({ world, cases });

  const before = at.map(pose);

  for (let step = 0; step < Math.round(seconds / TICK); step += 1) {
    mujoco.mj_step(model, data);
  }

  return at.every((start, index) => {
    const [x, y, z, ...turn] = pose(start);
    const [x0, y0, z0, ...turn0] = before[index];
    // Two unit quaternions `dot` apart are turned 2 acos(|dot|) from each other.
    const dot = turn.reduce((sum, value, axis) => {
      return sum + value * turn0[axis];
    }, 0);

    return (
      Math.hypot(x - x0, y - y0, z - z0) < DRIFT.distance &&
      2 * Math.acos(Math.min(1, Math.abs(dot))) < DRIFT.turn
    );
  });
};

export { holds };
