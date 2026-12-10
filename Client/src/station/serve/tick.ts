import { TICK } from 'arm/physics/constants';
import type { Station } from 'arm/station/station';

import { board } from './board';
import type { Answer, Input } from './types';

/**
 * One tick of the hub's clock: the station takes what it's offered and runs
 * on with the pallets and belts as the hub has them, then its arm's world
 * runs as many steps, the controller's reports handled as they come, and
 * the cases set on a belt that came to rest go to the hub (D178).
 */
const tick = (
  station: Station,
  { steps, paused, targets, riders, moving, offered, others }: Input
): Answer => {
  const read = board(targets);

  if (others) {
    station.others(others.cases, others.room);
  }

  station.pause(paused);
  offered.forEach((rider) => {
    station.receive(rider);
  });
  station.tick(steps * TICK, read.board, riders, moving);
  station.step(steps);

  const moved = station.moved();

  station.land(moved);

  return {
    events: [...read.said, ...station.drain()],
    picture: station.picture(),
    moved,
  };
};

export { tick };
