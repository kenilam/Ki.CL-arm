import type { Joints, Point } from 'arm/protocol';
import * as arm from 'arm/model/arm';
import { bearing, forward, turn } from 'arm/model/kinematics';

import { stand } from './arrange';
import { mujoco } from './mujoco';
import type { World } from './types';

/** A case on the pad: which, where its centre hangs from the pad, and how it's turned from the pad's heading. */
type Carried = { id: string; offset: Point; yaw: number };

/** A part of the arm and what it comes near: a case, an obstacle, or a pallet or belt. */
type Meeting = {
  part: 'gripper' | 'link' | 'load';
  near: { case: string } | { obstacle: string } | 'standing';
};

/**
 * What the arm at `joints`, and the case it carries, come within the
 * probe's margin of (`probe`). Every other case stands where `arrange` put it.
 */
const meets = ({
  world,
  joints,
  carried,
}: {
  world: World;
  joints: Joints;
  carried?: Carried;
}): Meeting[] => {
  const { model, data, cases, obstacles, pad } = world;
  const load = [...cases].find(([, { id }]) => {
    return id === carried?.id;
  });

  data.qpos.set(arm.values(joints));

  if (carried && load) {
    const tool = forward(joints);
    const facing = bearing(joints);
    const shift = turn(carried.offset, facing);

    stand({
      world,
      body: load[1].body,
      centre: { x: tool.x + shift.x, y: tool.y + shift.y, z: tool.z + shift.z },
      yaw: facing + carried.yaw,
    });
    // The load meets what's round it, never the arm that holds it.
    model.geom_contype[load[0]] = 1;
    model.geom_conaffinity[load[0]] = 0;
  }

  mujoco.mj_kinematics(model, data);
  mujoco.mj_collision(model, data);

  const root = model.body_rootid[pad];
  const part = (geom: number): Meeting['part'] | null => {
    if (geom === load?.[0]) {
      return 'load';
    }

    if (model.body_rootid[model.geom_bodyid[geom]] !== root) {
      return null;
    }

    return model.geom_bodyid[geom] === pad ? 'gripper' : 'link';
  };
  const near = (geom: number): Meeting['near'] => {
    const one = cases.get(geom);

    if (one) {
      return { case: one.id };
    }

    const obstacle = obstacles.get(geom);

    return obstacle ? { obstacle } : 'standing';
  };
  const list = data.contact;
  const pairs = Array.from({ length: data.ncon }, (_unused, index) => {
    const contact = list.get(index)!;
    const { geom1, geom2, dist } = contact;

    contact.delete();

    return { geom1, geom2, dist };
  });

  list.delete();

  // A convex pair, a cylinder and a box among them, can be reported well past its margin.
  const found = pairs
    .filter(({ geom1, geom2, dist }) => {
      return (
        dist < Math.max(model.geom_margin[geom1], model.geom_margin[geom2])
      );
    })
    .flatMap(({ geom1, geom2 }) => {
      const [mine, other] = part(geom1) ? [geom1, geom2] : [geom2, geom1];
      const which = part(mine);

      return which && !part(other) ? [{ part: which, near: near(other) }] : [];
    });

  if (load) {
    model.geom_contype[load[0]] = 0;
    model.geom_conaffinity[load[0]] = 1;
  }

  return found;
};

export { meets };
export type { Carried, Meeting };
