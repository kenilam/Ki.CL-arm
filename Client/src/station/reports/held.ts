import type { Report } from 'arm/protocol';
import { replan } from 'arm/station/jobs';
import { note, type Station } from 'arm/station/state';

/** The arm stopped: by its sensors, what they saw goes into the picture and the job is checked against it. */
const held = (station: Station, report: Extract<Report, { type: 'held' }>) => {
  if (report.cause !== 'sensor') {
    return;
  }

  note(
    station,
    `${report.seen.join(', ')} in the way`,
    'warning',
    'planning again'
  );

  // A hold by contact names nothing the planner could route round: the physics stopped short of a
  // pose. The only answer is a new plan from where the arm is, now.
  if (report.seen.includes('contact')) {
    replan(station);

    return;
  }

  report.seen.forEach((id) => {
    return station.sensed.add(id);
  });
  station.dirty = true;
};

export { held };
