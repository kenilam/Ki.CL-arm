import * as state from 'arm/station/state';

/** The station's picture of its cell, for the hub. */
const create = (station: state.Station) => {
  return {
    picture: () => {
      return state.picture(station);
    },
  };
};

export { create };
