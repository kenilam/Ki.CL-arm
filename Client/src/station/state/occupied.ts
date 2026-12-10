import * as layout from 'arm/grid/layout';

import type { Picture } from './picture';

const occupied = (station: Picture) => {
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
