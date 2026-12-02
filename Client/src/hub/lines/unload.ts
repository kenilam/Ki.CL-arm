import type { Riding } from 'arm/hub/state';

import type { ending } from './ending';

/** Whatever sits on a zone whose arm is ready comes off first. */
const unload = (zones: ReturnType<typeof ending>, riding: Riding[]) => {
  for (let order = riding.length - 1; order >= 0; order--) {
    const rider = riding[order];
    const zone = zones.find(({ at }) => {
      return Math.abs(at - rider.at) < 1e-6;
    });

    if (zone && zone.station.receive({ ...rider, distance: 0 })) {
      riding.splice(order, 1);
    }
  }
};

export { unload };
