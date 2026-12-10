import type { World } from 'arm/station/spec';

import { headroom } from './headroom';
import { known } from './known';
import type { Station } from './station';

/** The cell as the planner takes it. */
const world = (station: Station): World => {
  return {
    cases: station.cases,
    obstacles: known(station),
    scratch: station.scratch,
    trial: station.trial,
    headroom: headroom(station),
  };
};

export { world };
