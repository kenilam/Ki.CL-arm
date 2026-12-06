import type { Layout } from 'arm/grid/layout';
import * as state from 'arm/station/state';

const create = (station: state.Station) => {
  return {
    clash: (next: Layout) => {
      return state.clash(station, next);
    },
  };
};

export { create };
