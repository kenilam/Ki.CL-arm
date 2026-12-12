import type { Obstacle } from 'arm/protocol';
import * as place from 'arm/hub/room';
import type { Hub } from 'arm/hub/state';
import * as walkers from 'arm/hub/walkers';

import { room } from './room';

/** The obstacles as they may stand: one moved or resized where it can't go stays as it was (D69), a walker counted where it has walked to (D188). */
const settle = (hub: Hub, boxes: Obstacle[]) => {
  const floor = room(hub);

  return boxes.map((box) => {
    const was = hub.placed.find(({ id }) => {
      return id === box.id;
    });

    if (!was) {
      return box;
    }

    const { from, to } = walkers.stands(hub, was, box);

    return place.moves(floor, from, to) ? box : was;
  });
};

export { settle };
