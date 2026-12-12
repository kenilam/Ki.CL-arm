import * as state from 'arm/hub/state';

/** Everything the floor keeps, as data, for the whole floor to go on from on another machine (D190). */
const create = (hub: state.Hub) => {
  return {
    /** Between ticks only: `saved` is called once every station has saved itself. */
    save: (saved: (floor: state.Saved) => void) => {
      state.save({ hub, saved });
    },
  };
};

export { create };
