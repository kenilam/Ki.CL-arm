import type { Joints } from 'arm/protocol';
import * as arm from 'arm/model/arm';

import { carry } from './carry';
import { mujoco } from './mujoco';
import type { World } from './types';

/** Puts the arm at `joints` by hand, at rest, with the case the pad holds (D209). */
const place = ({ world, joints }: { world: World; joints: Joints }) => {
  const { model, data } = world;

  data.qpos.set(arm.values(joints));
  data.qvel.fill(0);
  data.ctrl.set(arm.values(joints));
  mujoco.mj_forward(model, data);
  carry(world);
  mujoco.mj_forward(model, data);
};

export { place };
