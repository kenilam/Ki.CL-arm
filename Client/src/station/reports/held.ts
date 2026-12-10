import type { Report } from 'arm/protocol';
import { replan, stuck } from 'arm/station/jobs';
import { note, type Station } from 'arm/station/state';

/** The arm stopped: by its sensors, what they saw goes into the picture and the job is planned again with it. */
const held = (station: Station, report: Extract<Report, { type: 'held' }>) => {
  if (report.cause !== 'sensor') {
    return;
  }

  if (report.seen.includes('stall')) {
    stuck(station);

    return;
  }

  // A hold by contact names nothing the planner could route round: the physics stopped short of a
  // pose. The only answer is a new plan from where the arm is, now.
  if (report.seen.includes('contact')) {
    note(station, 'contact', 'warning');
    replan(station);

    return;
  }

  note(station, 'held', 'warning', { obstacles: report.seen });

  // Held, the arm waits for a plan that knows what its sensors found: the one it has would trip them
  // again, even where it still clears, so it's planned again from where the arm is.
  report.seen.forEach((id) => {
    return station.sensed.add(id);
  });
  replan(station);
};

export { held };
