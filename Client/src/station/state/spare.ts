import { SIDES } from 'arm/grid/hex';
import { own } from 'arm/grid/layout';

import type { Station } from './station';

/** The first slot free for a pallet of the cell's own, if there's one. */
const spare = (station: Station) => {
  return SIDES.find((each) => {
    return own(station.layout, each) && !station.taken.has(each);
  });
};

export { spare };
