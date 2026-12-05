import type { Box } from 'arm/protocol';
import { covers } from 'arm/grid/layout';

import { collide } from './collide';
import { CEILING, SPAN } from './constants';
import { enclose } from './enclose';
import { solids } from './solids';
import type { Room } from './types';

/** Whether obstacle `box` stands on the floor, clear of every belt and of everything standing there; the arms aren't counted. A turned obstacle is checked by its real outline, except against a belt, which meets the box round it. */
const clear = (room: Room, box: Box) => {
  const around = enclose(box);
  const inside =
    box.min.y >= 0 &&
    box.max.y <= CEILING &&
    box.max.x - box.min.x <= SPAN &&
    box.max.z - box.min.z <= SPAN &&
    around.min.x >= room.bounds.min.x &&
    around.max.x <= room.bounds.max.x &&
    around.min.z >= room.bounds.min.z &&
    around.max.z <= room.bounds.max.z;

  return (
    inside &&
    !room.lines.some((line) => {
      return covers(line, around);
    }) &&
    !solids(room, box.id).some((solid) => {
      return collide(box, solid);
    })
  );
};

export { clear };
