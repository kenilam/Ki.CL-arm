import type { Hex } from 'arm/grid/hex';
import * as commands from 'arm/station/commands';
import type { Station } from 'arm/station/state';

/** Sends `target` off on belt `line`; `to` is the cell it's bound for, if known. */
const create = (station: Station) => {
  return {
    order: (target: string, line: string, to: Hex | null = null) => {
      return commands.order(station, target, line, to);
    },
  };
};

export { create };
