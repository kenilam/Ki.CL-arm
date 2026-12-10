import type { Solids } from 'arm/protocol';
import type { Station } from 'arm/station/state';

const create = (station: Station) => {
  return {
    /** What stands round the arm, which its world hears with the cases before it next steps. */
    solids: (next: Omit<Solids, 'cases'>) => {
      station.solids = next;
    },
  };
};

export { create };
