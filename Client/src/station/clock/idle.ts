import * as state from 'arm/station/state';

/** Nothing queued, under way, held or picked up, and not stopped: said once each way. */
const idle = (station: state.Station) => {
  const now =
    !station.halted &&
    !station.job &&
    !station.queue.length &&
    !station.holding &&
    !station.claims.size;

  if (now !== station.idled) {
    station.idled = now;
    state.say(station, { type: 'idle', idle: now });
  }
};

export { idle };
