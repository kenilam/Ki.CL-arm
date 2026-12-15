import { SIDES } from 'arm/grid/hex';
import { own } from 'arm/grid/layout';
import { onSlot } from 'arm/station/vision';

import type { Station } from './station';

/** The first slot free for a pallet of the cell's own, if there's one, with nothing the camera sees standing on it (D243). */
const spare = (station: Station) => {
  return SIDES.find((each) => {
    if (!own(station.layout, each) || station.taken.has(each)) {
      return false;
    }

    const seen = onSlot({
      side: each,
      boxes: station.catalogue,
      walking: station.walkers,
    });

    return !seen.obstacles.length && !seen.walkers.length;
  });
};

export { spare };
