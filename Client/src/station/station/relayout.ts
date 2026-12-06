import type { Layout } from 'arm/grid/layout';
import * as commands from 'arm/station/commands';
import type { Station } from 'arm/station/state';

const create = (station: Station) => {
  return {
    relayout: (next: Layout) => {
      return commands.relayout(station, next);
    },
  };
};

export { create };
