import * as layout from 'arm/grid/layout';

import { occupied } from './occupied';
import type { Station } from './station';

const fit = (station: Station, next: layout.Layout): layout.Layout => {
  return {
    ...next,
    pallets: station.layout.pallets,
    buffer: layout.kept({
      buffer: station.layout.buffer,
      next,
      taken: occupied(station),
    }),
  };
};

export { fit };
