import * as links from 'arm/station/links';
import type { Station } from 'arm/station/state';

const create = (station: Station) => {
  return {
    step: (steps: number) => {
      return links.step(station, steps);
    },
  };
};

export { create };
