import * as hex from 'arm/grid/hex';
import type { Target } from 'arm/hub/board';
import type { Station } from 'arm/station/state';

/** Whether a target's cases stay in this cell: bound for it, they go onto pallets of the arm's own. */
const here = (station: Station, target: Target) => {
  return hex.index(target.to) === hex.index(station.hex);
};

export { here };
