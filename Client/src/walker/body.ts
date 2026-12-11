import type { Box } from 'arm/protocol';

import { BODY } from './constants';
import type { Walker } from './types';

const body = ({ id, at }: Pick<Walker, 'id' | 'at'>): Box => {
  return {
    id,
    min: { x: at.x - BODY.radius, y: 0, z: at.z - BODY.radius },
    max: { x: at.x + BODY.radius, y: BODY.height, z: at.z + BODY.radius },
  };
};

export { body };
