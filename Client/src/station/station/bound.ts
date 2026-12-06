import * as state from 'arm/station/state';

const create = (station: state.Station) => {
  return {
    bound: (belt: string) => {
      return state.bound(station, belt);
    },
  };
};

export { create };
