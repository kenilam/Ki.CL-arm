import type { Joints } from 'arm/protocol';
import * as arm from 'arm/model/arm';

import { mujoco } from './mujoco';
import type { World } from './types';

const place = ({
  world: { model, data },
  joints,
}: {
  world: World;
  joints: Joints;
}) => {
  data.qpos.set(arm.values(joints));
  data.qvel.fill(0);
  data.ctrl.set(arm.values(joints));
  mujoco.mj_forward(model, data);
};

export { place };
