import type { Station } from 'arm/station/state';

import { clear } from './clear';

/** Whether this arm could take a case off `belt` now: at the end of it, free, and its pick zone clear. */
const ready = (station: Station, belt: string) => {
  return (
    station.layout.belts.some((one) => {
      return one.id === belt && one.end;
    }) &&
    !station.halted &&
    !station.job &&
    !station.queue.length &&
    !station.holding &&
    clear(station, belt)
  );
};

export { ready };
