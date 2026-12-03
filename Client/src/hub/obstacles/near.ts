import type { Box } from 'arm/protocol';
import { centre, type Hex } from 'arm/grid/hex';

import * as place from 'arm/hub/room';

import { HEARS } from './constants';

/** Whether any of `boxes` comes within an arm's reach of the base at `hex`, on the floor. */
const near = (hex: Hex, boxes: Box[]) => {
  const { x, z } = centre(hex);

  return boxes.map(place.enclose).some(({ min, max }) => {
    const dx = Math.max(min.x - x, 0, x - max.x);
    const dz = Math.max(min.z - z, 0, z - max.z);

    return Math.hypot(dx, dz) <= HEARS;
  });
};

export { near };
