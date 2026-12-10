import { TICK } from 'arm/physics/constants';
import type { Station } from 'arm/station/station';

import { board } from './board';
import type { Answer, Input } from './types';

/**
 * One tick of the hub's clock: the station takes what it's offered and runs
 * on with the pallets and belts as the hub has them, then its arm's world
 * runs as many steps, the controller's reports handled as they come, the
 * cases set on a belt that came to rest go to the hub, and the record takes
 * where the cell's own cases came to rest (D178).
 */
const tick = (
  station: Station,
  {
    steps,
    playing,
    paused,
    targets,
    riders,
    moving,
    offered,
    handed,
    others,
  }: Input
): Answer => {
  const read = board(targets);

  if (others) {
    station.others(others.cases, others.room);
  }

  station.play(playing);
  station.pause(paused);
  offered.forEach((rider) => {
    station.receive(rider);
  });
  handed.forEach(({ own, to }) => {
    station.take(own, to);
  });
  station.tick(steps * TICK, read.board, riders, moving);
  station.step(steps);

  const moved = station.moved();

  station.land(moved);
  station.rest(moved);

  return {
    events: [...read.said, ...station.drain()],
    picture: station.picture(),
    moved,
  };
};

export { tick };
