import type { Box } from 'arm/protocol';

import { fits } from './fits';
import type { Room } from './types';

// How finely a side is pushed out, in metres.
const STEP = 0.01;

type Axis = 'x' | 'y' | 'z';

/** How far each side of `box` can be pushed out along `axis` before it meets something, the floor's edge or the ceiling, holding the other side where it is. */
const reach = (room: Room, box: Box, axis: Axis) => {
  const push = (side: 'min' | 'max', by: number) => {
    let at = box[side][axis];

    while (fits(room, { ...box, [side]: { ...box[side], [axis]: at + by } })) {
      at += by;
    }

    return at;
  };

  return { low: push('min', -STEP), high: push('max', STEP) };
};

export { reach };
