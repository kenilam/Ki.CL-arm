import type { Station } from 'arm/station/state';

/** Holds the arm where it is while its alarm is on or the visitor holds the floor, and lets it go on after. */
const pause = (station: Station, on: boolean) => {
  if (station.paused === on) {
    return;
  }

  station.paused = on;
  station.link.send({ type: on ? 'hold' : 'resume', arm: station.id });
};

export { pause };
