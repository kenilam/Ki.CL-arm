import type { Capacity } from 'arm/hub/board';
import * as commands from 'arm/station/commands';
import type { Station } from 'arm/station/state';

/** Sets how many pallets this arm may pick up per period. */
const configure = (station: Station) => {
  return {
    configure: (next: Capacity) => {
      return commands.configure(station, next);
    },
  };
};

export { configure };
