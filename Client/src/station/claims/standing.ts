import type { Side } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';
import { edges, onBuffer } from 'arm/station/placement';
import type { Station } from 'arm/station/state';

/** The cases standing on the pallet on slot `side`: a case knocked off beside it isn't (D178). */
const standing = (station: Station, side: Side) => {
  const pallet = edges(layout.slot(side));

  return Object.values(station.cases).filter((one) => {
    return onBuffer(pallet, one);
  });
};

export { standing };
