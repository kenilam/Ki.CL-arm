import * as jobs from 'arm/station/jobs';
import * as state from 'arm/station/state';

/** Nothing queued, under way, held or picked up, and not stopped: said once each way, and the arm goes back up to rest (D131). */
const idle = (station: state.Station) => {
  const now =
    !state.busy(station) &&
    ![...station.claims.values()].some(({ working }) => {
      return working;
    });

  if (now !== station.idled) {
    station.idled = now;
    state.say(station, { type: 'idle', idle: now });

    // An arm at a line's end already over the belt for a case on its way stays there.
    if (now && !station.staged) {
      jobs.rest(station);
    }
  }
};

export { idle };
