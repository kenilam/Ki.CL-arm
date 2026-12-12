import type { Box } from 'arm/protocol';

import { radius } from './radius';
import type { Walker } from './types';

const body = ({
  id,
  at,
  height,
}: Pick<Walker, 'id' | 'at' | 'height'>): Box => {
  const half = radius({ height });

  return {
    id,
    min: { x: at.x - half, y: 0, z: at.z - half },
    max: { x: at.x + half, y: height, z: at.z + half },
  };
};

export { body };
