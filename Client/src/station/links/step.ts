import type { Station } from 'arm/station/state';

import { solids } from './solids';

/** Runs the arm's world on by `steps` steps, told first of any change round it. */
const step = (station: Station, steps: number) => {
  solids(station);

  return station.link.tick(steps);
};

export { step };
