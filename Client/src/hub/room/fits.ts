import type { Box } from 'arm/protocol';
import { covers } from 'arm/grid/layout';
import { intersects } from 'arm/station/world';

import { CEILING, FLOOR, SPAN } from './constants';
import { posed } from './posed';
import { solids } from './solids';
import type { Room } from './types';

/** Whether obstacle `box` can stand where it is: on the floor, and clear of every belt, every arm as it is posed, and everything else standing there. */
const fits = (room: Room, box: Box) => {
  const inside =
    box.min.y >= 0 &&
    box.max.y <= CEILING &&
    box.max.x - box.min.x <= SPAN &&
    box.max.z - box.min.z <= SPAN &&
    box.min.x >= -FLOOR &&
    box.max.x <= FLOOR &&
    box.min.z >= -FLOOR &&
    box.max.z <= FLOOR;

  return (
    inside &&
    !room.lines.some((line) => {
      return covers(line, box);
    }) &&
    !solids(room, box.id).some((solid) => {
      return intersects(box, solid, 0);
    }) &&
    !posed(room, box)
  );
};

export { fits };
