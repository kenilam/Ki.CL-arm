import type * as layout from 'arm/grid/layout';

import type { Station } from './station';

// The next layout with the pallets the station has, and its buffer where a floor rebuilt from the draft puts it (D168).
const fit = (station: Station, next: layout.Layout): layout.Layout => {
  return { ...next, pallets: station.layout.pallets };
};

export { fit };
