import * as state from 'arm/station/state';

const create = (station: state.Station) => {
  return {
    emptied: () => {
      return state.emptied(station);
    },
  };
};

export { create };
