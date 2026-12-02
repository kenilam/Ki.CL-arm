import * as links from 'arm/station/links';
import type { Station } from 'arm/station/state';

/** Greets the arm again over the link it has, and hands it what the one before it had. */
const create = (station: Station) => {
  return {
    wake: () => {
      return links.wake(station);
    },
  };
};

export { create };
