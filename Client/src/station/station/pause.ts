import * as commands from 'arm/station/commands';
import type { Station } from 'arm/station/state';

/** Holds the arm while an alarm is on somewhere on the floor, and lets it go on after. */
const create = (station: Station) => {
  return {
    pause: (on: boolean) => {
      return commands.pause(station, on);
    },
  };
};

export { create };
