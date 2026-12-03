import { centre, type Hex } from 'arm/grid/hex';

import type { Line } from './types';

/** Where `cell` is against a line: how far along it, and how far to its right. */
const beside = (found: Line, cell: Hex) => {
  const { x, z } = centre(cell);
  const dx = x - found.origin.x;
  const dz = z - found.origin.z;

  return {
    along: dx * Math.cos(found.heading) + dz * Math.sin(found.heading),
    lateral:
      dx * Math.cos(found.heading - Math.PI / 2) +
      dz * Math.sin(found.heading - Math.PI / 2),
  };
};

export { beside };
