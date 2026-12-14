import * as state from 'arm/station/state';

/** Everything the station keeps, as data (D190), its worlds left out of a copy (D204). */
const create = (station: state.Station) => {
  return {
    save: ({ worlds }: { worlds: boolean }) => {
      return state.save({ station, worlds });
    },
  };
};

export { create };
