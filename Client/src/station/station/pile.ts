import * as commands from 'arm/station/commands';
import type { Case } from 'arm/station/spec';
import type { Station } from 'arm/station/state';

/** Swaps the pile the station holds on a pallet for one the visitor set (D178). */
const create = (station: Station) => {
  return {
    pile: (id: string, cases: Case[]) => {
      return commands.pile(station, id, cases);
    },
  };
};

export { create };
