import type { Station } from 'arm/station/state';

/** Runs the arm's world on by `steps` steps. */
const step = (station: Station, steps: number) => {
  return station.link.tick(steps);
};

export { step };
