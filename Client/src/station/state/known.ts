import { vision } from 'arm/station/vision';

import type { Station } from './station';

/** The obstacles the station knows of: what the camera sees, and what the arm has found. */
const known = (station: Station) => {
  const seen = new Set([
    ...vision(station.layout, station.catalogue),
    ...station.sensed,
  ]);

  return station.catalogue.filter(({ id }) => {
    return seen.has(id);
  });
};

export { known };
