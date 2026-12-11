import type { Report } from 'arm/protocol';
import { recover } from 'arm/station/jobs';
import type { Station } from 'arm/station/state';

/** A plan finished: the job's, or a back-off that retraced all of its path, which the planner still didn't take (D176). */
const done = (station: Station, report: Extract<Report, { type: 'done' }>) => {
  if (station.job?.revision === report.revision) {
    station.job = null;
  }

  if (station.backing === report.revision) {
    recover(station);
  }
};

export { done };
