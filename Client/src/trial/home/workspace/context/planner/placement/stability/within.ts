import type { Extent } from 'arm/trial/home/workspace/context/spec';

import { OVERHANG } from './constants';
import { PALLETS } from './pallets';

const within = (box: Extent) => {
  return PALLETS.some(({ x, z }) => {
    return (
      box.min.x > x[0] - OVERHANG &&
      box.max.x < x[1] + OVERHANG &&
      box.min.z > z[0] - OVERHANG &&
      box.max.z < z[1] + OVERHANG
    );
  });
};

export { within };
