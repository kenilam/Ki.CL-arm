import * as links from 'arm/station/links';
import type { Station } from 'arm/station/state';

/** Greets the arm again over the link it has, and hands it what the one before it had. */
const wake = (station: Station) => {
  return {
    wake: () => {
      return links.wake(station);
    },
  };
};

export { wake };
