import * as state from 'arm/hub/state';

/** Everything the floor keeps, as data, for the whole floor to go on from on another machine (D190). */
const create = (hub: state.Hub) => {
  return {
    /** Between ticks only: `saved` is called once every station has saved itself, its worlds left out of a copy (D204). */
    save: (given: Omit<Parameters<typeof state.save>[0], 'hub'>) => {
      state.save({ hub, ...given });
    },
  };
};

export { create };
