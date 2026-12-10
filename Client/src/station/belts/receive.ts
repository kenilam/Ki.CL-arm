import * as layout from 'arm/grid/layout';
import type { Rider } from 'arm/station/events';
import * as jobs from 'arm/station/jobs';
import * as state from 'arm/station/state';

import { ready } from './ready';

/**
 * A case the belt has brought to the pick zone at the end of the line.
 * The arm's world has it where it rode, across the belt too (D178). It
 * comes off onto a pallet of this cell's own, set down for it if
 * there's none yet, once the arm has taken the last one away. Says
 * whether it was taken; otherwise it waits on the belt.
 */
const receive = (station: state.Station, rider: Rider) => {
  const belt = station.layout.belts.find((one) => {
    return one.id === rider.belt && one.end;
  });

  if (!belt) {
    return false;
  }

  // Only when free to take it now: another arm at the end may be, and the belt goes on to it.
  if (!ready(station, belt.id)) {
    return false;
  }

  const point = layout.onBelt(belt, belt.pick, rider.lateral);

  if (!station.outbound.length && !jobs.spread(station)) {
    jobs.stop(station);

    return false;
  }

  station.cases[rider.id] = {
    ...rider.own,
    at: { ...point, y: belt.height + rider.own.size[1] / 2 },
    yaw: rider.yaw,
  };
  station.queue.push({
    target: rider.id,
    belt: null,
    of: null,
    to: station.hex,
  });
  state.say(station, { type: 'received', rider: rider.id });
  state.note(station, 'arrived', 'info', { case: rider.id });
  state.show(station);

  return true;
};

export { receive };
