import { STILL } from 'arm/controller/constants';

import type { World } from 'arm/physics';

/** Whether the arm's joints have stopped, which come first in `qvel`, a motor each. */
const still = ({ model, data }: World) => {
  const speeds: Float64Array = data.qvel.subarray(0, model.nu);

  return speeds.every((speed) => {
    return Math.abs(speed) < STILL;
  });
};

export { still };
