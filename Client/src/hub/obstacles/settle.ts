import type { Obstacle } from 'arm/protocol';
import * as place from 'arm/hub/room';
import type { Hub } from 'arm/hub/state';

import { room } from './room';

/** The obstacles as they may stand: one moved where it can't go stays where it was (D69). */
const settle = (hub: Hub, boxes: Obstacle[]) => {
  const floor = room(hub);

  return boxes.map((box) => {
    const was = hub.blocks.find(({ id }) => {
      return id === box.id;
    });

    return !was || place.moves(floor, was, box) ? box : was;
  });
};

export { settle };
