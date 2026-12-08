import * as commands from 'arm/station/commands';
import type { Station } from 'arm/station/state';

/** Sets the buffer's own queue: the cases set aside on it, in the order they go (D132). */
const create = (station: Station) => {
  return {
    buffer: (queue: string[]) => {
      return commands.buffer(station, queue);
    },
  };
};

export { create };
