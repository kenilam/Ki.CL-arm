import type { Box } from 'arm/protocol';
import { centre, type Hex } from 'arm/grid/hex';

import { HEARS } from './constants';
import { far } from './far';

/** Whether any of `boxes` comes within an arm's reach of the base at `hex`, on the floor. */
const near = (hex: Hex, boxes: Box[]) => {
  const base = centre(hex);

  return boxes.some((box) => {
    return far({ base, box }) <= HEARS;
  });
};

export { near };
