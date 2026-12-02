import type { Station } from 'arm/station/state';

import { current } from './current';

/** The move and waypoint the arm is on, from its telemetry. */
const at = (station: Station) => {
  const { job } = station;
  const step = Math.min(current(station) ?? 0, (job?.owners.length ?? 1) - 1);

  return job?.owners[step] ?? { move: 0, step: 0 };
};

export { at };
