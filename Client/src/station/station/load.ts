import type { Box } from 'arm/protocol';
import * as commands from 'arm/station/commands';
import type { Station } from 'arm/station/state';

/** Starts over with `catalogue` the obstacles the cell may hold. */
const create = (station: Station) => {
  return {
    load: (catalogue: Box[]) => {
      return commands.load(station, catalogue);
    },
  };
};

export { create };
