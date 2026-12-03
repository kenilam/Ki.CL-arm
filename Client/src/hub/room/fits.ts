import type { Box } from 'arm/protocol';

import { clear } from './clear';
import { posed } from './posed';
import type { Room } from './types';

/** Whether obstacle `box` can stand where it is: on the floor, and clear of every belt, every arm as it is posed, and everything else standing there. */
const fits = (room: Room, box: Box) => {
  return clear(room, box) && !posed(room, box).length;
};

export { fits };
