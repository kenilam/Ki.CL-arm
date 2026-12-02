import { COMING } from 'arm/station/constants';
import type { Station } from 'arm/station/state';

import { swing } from './swing';

/**
 * At the end of a line, an idle arm moves over the pick zone while a case
 * is on its way to it, so it lifts it off as soon as it arrives and the
 * line stands still no longer than it must.
 */
const stage = (station: Station) => {
  const belt = station.layout.belts.find((one) => {
    return one.end;
  });

  if (
    !belt ||
    station.halted ||
    station.job ||
    station.queue.length ||
    station.holding ||
    !station.telemetry
  ) {
    station.staged = false;

    return;
  }

  const coming = [...station.riders.values()].some((rider) => {
    return rider.belt === belt.id && rider.distance > belt.pick - COMING;
  });

  if (coming && !station.staged) {
    swing(station, belt);
  } else if (!coming) {
    station.staged = false;
  }
};

export { stage };
