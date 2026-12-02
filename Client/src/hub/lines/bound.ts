import type { Line as Geometry } from 'arm/grid/layout';
import type { Riding } from 'arm/hub/state';
import { ROOM } from 'arm/station/constants';

import type { ending } from './ending';

/** How far a rider may go before a pick zone stops it. */
const bound = (
  found: Geometry,
  zones: ReturnType<typeof ending>,
  rider: Riding
) => {
  const coming = zones.filter(({ at }) => {
    return at >= rider.at - 1e-6;
  });
  let limit = rider.at;

  for (const [step, each] of coming.entries()) {
    const clear = each.station.clear(found.id);

    if (each.station.ready(found.id) || (clear && step === coming.length - 1)) {
      limit = each.at;

      break;
    }

    if (!clear) {
      limit = each.at - ROOM;

      break;
    }
  }

  return limit;
};

export { bound };
