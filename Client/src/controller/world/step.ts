import * as arm from 'arm/model/arm';
import type { Drive } from 'arm/controller/servo';

import { mujoco } from './mujoco';
import type { World } from './types';

const step = ({
  world: { model, data, lead },
  drive,
}: {
  world: World;
  drive: Drive;
}) => {
  const speeds = arm.values(drive.velocity);

  arm.values(drive.joints).forEach((value, index) => {
    data.ctrl[index] = value + lead[index] * speeds[index];
  });
  mujoco.mj_step(model, data);
};

export { step };
