import type { Solids } from 'arm/protocol';
import * as links from 'arm/station/links';
import type { Station } from 'arm/station/state';

const create = (station: Station) => {
  return {
    solids: (next: Solids) => {
      return links.solids(station, next);
    },
  };
};

export { create };
