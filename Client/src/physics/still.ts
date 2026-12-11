import type { Placement, Point } from 'arm/protocol';

import { stand } from './arrange';
import { FREE } from './constants';
import type { World } from './types';

/** Stands case body `body` at `centre`, turned `yaw` or by `quaternion`, still, and makes that where the world resets it to. */
const still = ({
  world,
  body,
  centre,
  yaw = 0,
  quaternion,
}: {
  world: World;
  body: number;
  centre: Point;
  yaw?: number;
  quaternion?: Placement['quaternion'];
}) => {
  const { model, data } = world;
  const joint = model.body_jntadr[body];
  const qpos = model.jnt_qposadr[joint];
  const qvel = model.jnt_dofadr[joint];

  stand({ world, body, centre, yaw, quaternion });
  model.qpos0.set(data.qpos.subarray(qpos, qpos + FREE.qpos), qpos);
  data.qvel.fill(0, qvel, qvel + FREE.qvel);
};

export { still };
