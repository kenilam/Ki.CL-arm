import type { Hub } from 'arm/hub/state';

/** Plays the floor, or pauses it: the visitor's first edit pauses it, and it plays again at their word (D174). */
const create = (hub: Hub) => {
  return {
    play: (on: boolean) => {
      hub.playing = on;
    },
    playing: () => {
      return hub.playing;
    },
  };
};

export { create };
