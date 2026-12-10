import type { Side } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';
import type { Station } from 'arm/station/state';

/** The cases standing on the pallet on slot `side`. */
const standing = (station: Station, side: Side) => {
  const [x, , z] = layout.slot(side);

  return Object.values(station.cases).filter((one) => {
    return Math.abs(one.at.x - x) < 0.75 && Math.abs(one.at.z - z) < 0.75;
  });
};

export { standing };
