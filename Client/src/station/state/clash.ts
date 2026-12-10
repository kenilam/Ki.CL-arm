import * as layout from 'arm/grid/layout';

import { occupied } from './occupied';
import type { Picture } from './picture';

// The slots something here holds that a change would cover, by the rule the page checks too (D162, D168).
const clash = (station: Picture, next: layout.Layout) => {
  return layout.clash({
    held: occupied(station),
    next,
    now: station.layout,
  });
};

export { clash };
