import type { Capacity } from 'arm/hub/board';
import type { Station } from 'arm/station/state';

/** Sets how many pallets this arm may pick up per period. */
const configure = (station: Station, next: Capacity) => {
  station.limit = next;
};

export { configure };
