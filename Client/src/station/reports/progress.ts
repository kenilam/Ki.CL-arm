import type { Report } from 'arm/protocol';
import { quit } from 'arm/station/jobs';
import { answered, type Station } from 'arm/station/state';

import { pickUp } from './pick-up';
import { setDown } from './set-down';

/** One instruction done: past the slow move after a P0, the arm's answer ends (D176); a pick or place moves a case in the cell. */
const progress = (
  station: Station,
  { revision, step }: Extract<Report, { type: 'progress' }>
) => {
  const slowed = station.answering?.slowed;

  if (slowed?.revision === revision && step >= slowed.step) {
    answered(station);
  }

  const job = station.job;

  if (!job || revision !== job.revision) {
    return;
  }

  const done = job.steps[step];
  const act = job.acts.find((one) => {
    return one.step === step;
  });

  // Off on a swing: the pad has left the stack's column.
  if (done?.do === 'move' && done.ease === 'swing') {
    station.touching = false;
  }

  if (!act) {
    return;
  }

  if (act.action === 'pick') {
    pickUp(station, act.move);
  }

  if (act.action === 'place' && station.holding) {
    setDown(station, act.move, station.holding, job.to);
  }

  // Its case was taken off the queue during the grip: the job ends now the grip is done (D130).
  if (job.dropped && station.job === job) {
    quit(station);
  }
};

export { progress };
