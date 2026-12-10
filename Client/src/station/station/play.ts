import type { Station } from 'arm/station/state';

/** Whether the floor plays: while it's paused, the station takes changes and plans nothing till play (D181). */
const create = (station: Station) => {
  return {
    play: (on: boolean) => {
      station.playing = on;
    },
  };
};

export { create };
