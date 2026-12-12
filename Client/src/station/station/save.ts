import * as state from 'arm/station/state';

/** Everything the station keeps, as data (D190). */
const create = (station: state.Station) => {
  return {
    save: () => {
      return state.save(station);
    },
  };
};

export { create };
