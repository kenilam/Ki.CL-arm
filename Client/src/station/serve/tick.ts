import { TICK } from 'arm/controller/constants';
import type { Station } from 'arm/station/station';

import { board } from './board';
import type { Answer, Input } from './types';

/**
 * One tick of the hub's clock: the station takes what it's offered and runs
 * on with the pallets and belts as the hub has them, then its arm's world
 * runs as many steps, the controller's reports handled as they come.
 */
const tick = (
  station: Station,
  { steps, paused, targets, riders, moving, offered }: Input
): Answer => {
  const read = board(targets);

  station.pause(paused);
  offered.forEach((rider) => {
    station.receive(rider);
  });
  station.tick(steps * TICK, read.board, riders, moving);
  station.step(steps);

  return {
    events: [...read.said, ...station.drain()],
    picture: station.picture(),
  };
};

export { tick };
