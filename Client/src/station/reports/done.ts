import type { Report } from 'arm/protocol';
import { recover } from 'arm/station/jobs';
import type { Job, Station } from 'arm/station/state';

/** The policy's goal is done. One that only cleared the way leaves the case asked for next in the queue, planned again from the floor as it stands now (D369). */
const goOn = (station: Station, { belt, moves, of, target, to }: Job) => {
  station.failures.delete(target);

  if (moves[0]?.id !== target) {
    station.queue.unshift({ belt, of, target, to });
  }
};

/** A plan finished: the job's, or a back-off that retraced all of its path, which the planner still didn't take (D176). */
const done = (station: Station, report: Extract<Report, { type: 'done' }>) => {
  const { job } = station;

  if (job?.revision === report.revision) {
    station.job = null;

    if (station.policy) {
      goOn(station, job);
    }
  }

  if (station.backing === report.revision) {
    recover(station);
  }
};

export { done };
