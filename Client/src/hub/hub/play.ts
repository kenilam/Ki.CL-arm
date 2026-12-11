import type { Hub } from 'arm/hub/state';

/** Plays the floor, or pauses it: only the visitor's play button does either (D174). */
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
