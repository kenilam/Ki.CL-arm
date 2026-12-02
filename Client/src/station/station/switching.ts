import * as links from 'arm/station/links';
import type { Station } from 'arm/station/state';

/** Whether a new link has been dialled and the arm on it has yet to answer. */
const switching = (station: Station) => {
  return {
    switching: () => {
      return links.switching(station);
    },
  };
};

export { switching };
