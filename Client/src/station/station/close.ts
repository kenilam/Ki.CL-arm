import * as links from 'arm/station/links';
import type { Station } from 'arm/station/state';

/** Stops listening and closes the arm's links. */
const create = (station: Station) => {
  return {
    close: () => {
      return links.close(station);
    },
  };
};

export { create };
