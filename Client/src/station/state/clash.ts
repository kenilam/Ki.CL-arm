import * as layout from 'arm/grid/layout';

import { occupied } from './occupied';
import type { Station } from './station';

const clash = (station: Station, next: layout.Layout) => {
  return occupied(station).filter((side) => {
    return next.belts.some((belt) => {
      return layout.under(belt, side);
    });
  });
};

export { clash };
