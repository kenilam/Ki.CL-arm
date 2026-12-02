import { note, say, type Station } from 'arm/station/state';

import { cancel } from './cancel';
import { dispatch } from './dispatch';
import { refuse } from './refuse';
import { request } from './request';
import { resume } from './resume';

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

  const found = request(station, job);

  if ('moves' in found) {
    dispatch(station, job, found.moves);
    resume(station);

    if (station.halted) {
      station.halted = false;
      say(station, { type: 'calm' });
      note(station, 'found a way', 'confirm');
    }
  } else if (station.holding) {
    // Holding a case with nowhere to take it: stay held, and wait for the cell to change.
    if (!station.halted) {
      station.halted = true;
      say(station, { type: 'alarm' });
      note(station, 'stopped', 'error', 'no way on');
    }
  } else {
    cancel(station);
    refuse(station, job, found.refused);
    resume(station);
  }
};

export { replan };
