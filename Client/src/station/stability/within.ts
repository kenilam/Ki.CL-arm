import type { Layout } from 'arm/grid/layout';
import type { Extent } from 'arm/station/spec';

import { OVERHANG } from './constants';
import { pallets } from './pallets';

/** Whether a box stands within a pallet's edges, give or take the overhang. */
const within = (layout: Layout, box: Extent) => {
  return pallets(layout).some(({ x, z }) => {
    return (
      box.min.x > x[0] - OVERHANG &&
      box.max.x < x[1] + OVERHANG &&
      box.min.z > z[0] - OVERHANG &&
      box.max.z < z[1] + OVERHANG
    );
  });
};

export { within };
