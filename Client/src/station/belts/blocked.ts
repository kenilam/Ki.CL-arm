import * as layout from 'arm/grid/layout';
import type { Station } from 'arm/station/state';

import { occupied } from './occupied';

/** The belts with a case standing in their pick zone here, waiting for this arm: the whole line stops for it. */
const blocked = (station: Station) => {
  return station.layout.belts
    .filter((belt) => {
      return belt.end;
    })
    .filter((belt) => {
      return occupied(station, layout.onBelt(belt, belt.pick));
    })
    .map(({ id: belt }) => {
      return belt;
    });
};

export { blocked };
