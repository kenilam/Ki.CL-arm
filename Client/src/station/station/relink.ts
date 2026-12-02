import type { Link } from 'arm/protocol';
import * as links from 'arm/station/links';
import type { Station } from 'arm/station/state';

/** Puts the arm on `to` instead of the link it has now. */
const create = (station: Station) => {
  return {
    relink: (to: Link) => {
      return links.relink(station, to);
    },
  };
};

export { create };
