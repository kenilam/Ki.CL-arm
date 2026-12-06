import * as commands from 'arm/station/commands';
import type { Station } from 'arm/station/state';

const create = (station: Station) => {
  return {
    leave: () => {
      return commands.leave(station);
    },
  };
};

export { create };
