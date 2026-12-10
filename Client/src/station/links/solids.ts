import type { Solids } from 'arm/protocol';
import type { Station } from 'arm/station/state';

/** Tells the arm's world what stands round it. */
const solids = (station: Station, next: Solids) => {
  station.link.solids(next);
};

export { solids };
