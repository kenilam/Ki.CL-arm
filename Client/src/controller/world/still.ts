import { STILL } from 'arm/controller/constants';

import type { World } from './types';

const still = ({ data }: World) => {
  const speeds: Float64Array = data.qvel;

  return speeds.every((speed) => {
    return Math.abs(speed) < STILL;
  });
};

export { still };
