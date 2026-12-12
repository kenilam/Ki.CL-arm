import { note, say, type Job, type Station } from 'arm/station/state';

import { cancel } from './cancel';
import { dispatch } from './dispatch';
import { refuse } from './refuse';
import { request } from './request';
import { resume } from './resume';
import { think } from './think';

/** Works out `job` again and acts on it, unless another job has taken its place meanwhile. */
function* plan(station: Station, job: Job) {
  const found = yield* request(station, job);

  if (station.job !== job) {
    return;
  }

  if ('moves' in found) {
    dispatch(station, job, found.moves);
    resume(station);

    if (station.halted) {
      station.halted = null;
      say(station, { type: 'calm' });
      note(station, 'found_way', 'confirm');
    }
  } else if (station.holding) {
    // Holding a case with nowhere to take it: stay held, and wait for the cell to change.
    if (!station.halted) {
      station.halted = 'stopped';
      say(station, { type: 'alarm' });
      note(station, 'stopped', 'error');
    }
  } else {
    cancel(station);
    refuse(station, job, found.refused);
    resume(station);

    // A job given up leaves nothing the arm stopped for (D179).
    if (station.halted) {
      station.halted = null;
      say(station, { type: 'calm' });
    }
  }
}

/** Plans the job under way again from where the arm is; the arm holds till it's back. */
const replan = (station: Station) => {
  const job = station.job;

  if (!job || !station.telemetry) {
    return;
  }

  // Its case is down and the arm is only coming away from the belt: nothing left to plan.
  if (!station.holding && !station.cases[job.target]) {
    return;
  }

  station.link.send({ type: 'hold', arm: station.id });
  think({
    station,
    by: 'replan',
    begin: () => {
      return station.job === job ? plan(station, job) : null;
    },
  });
};

export { replan };
