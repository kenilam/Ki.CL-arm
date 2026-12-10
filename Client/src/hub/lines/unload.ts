import type { Riding } from 'arm/hub/state';

import type { ending } from './ending';

/** Whatever sits on a zone whose arm is ready is offered to it with its next tick: it comes off the belt once the arm says it took it. */
const unload = (zones: ReturnType<typeof ending>, riding: Riding[]) => {
  riding.forEach((rider) => {
    const zone = zones.find(({ at }) => {
      return Math.abs(at - rider.at) < 1e-6;
    });

    if (zone?.station.ready(rider.belt)) {
      zone.station.offer({ ...rider, distance: 0 });
    }
  });
};

export { unload };
