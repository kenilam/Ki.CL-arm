import * as layout from 'arm/grid/layout';

import type { Station } from './station';

const occupied = (station: Station) => {
  return layout.held({
    belts: station.layout.belts,
    cases: Object.values(station.cases),
    outbound: station.outbound,
    pallets: [
      ...station.taken,
      ...station.layout.pallets.map(({ side }) => {
        return side;
      }),
    ],
  });
};

export { occupied };
