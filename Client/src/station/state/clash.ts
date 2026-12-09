import * as layout from 'arm/grid/layout';

import { occupied } from './occupied';
import type { Station } from './station';

// The slots something here holds that a change would cover, by the rule the page checks too (D162, D168).
const clash = (station: Station, next: layout.Layout) => {
  return layout.clash({
    buffer: station.layout.buffer,
    held: occupied(station),
    next,
  });
};

export { clash };
