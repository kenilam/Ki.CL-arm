import * as arm from 'arm/model/arm';
import type { Drive } from 'arm/controller/servo';

import { mujoco, type World } from 'arm/physics';

const step = ({
  world: { model, data },
  drive,
}: {
  world: World;
  drive: Drive;
}) => {
  const speeds = arm.values(drive.velocity);

  // Each motor aims `lead` seconds of its reference's speed ahead of it, so the joint tracks it without lag.
  arm.values(drive.joints).forEach((value, index) => {
    const lead =
      -model.actuator_biasprm[index * 10 + 2] /
      model.actuator_gainprm[index * 10];

    data.ctrl[index] = value + lead * speeds[index];
  });
  mujoco.mj_step(model, data);
};

export { step };
