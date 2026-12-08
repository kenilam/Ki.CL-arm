import * as commands from 'arm/station/commands';
import type { Station } from 'arm/station/state';

/** Moves the arm with its unit (D125). */
const create = (station: Station) => {
  return {
    relocate: (to: Parameters<typeof commands.relocate>[1]) => {
      return commands.relocate(station, to);
    },
  };
};

export { create };
