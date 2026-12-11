import type { Report } from 'arm/protocol';
import { recover, stuck } from 'arm/station/jobs';
import { answer, type Station } from 'arm/station/state';

/**
 * The arm stopped by itself: a P0 (D176). What its sensors saw, or the
 * obstacles it touched, go into the picture, so the planner counts them.
 * Anything during a back-off stops it where it is.
 */
const held = (station: Station, report: Extract<Report, { type: 'held' }>) => {
  if (report.cause !== 'sensor') {
    return;
  }

  if (station.backing !== null) {
    return recover(station);
  }

  if (report.seen.includes('stall')) {
    return stuck(station);
  }

  const contact = report.seen.includes('contact');
  const obstacles = report.seen.filter((seen) => {
    return seen !== 'contact';
  });

  obstacles.forEach((id) => {
    return station.sensed.add(id);
  });
  answer(station, { key: contact ? 'contact' : 'held', values: { obstacles } });
  recover(station);
};

export { held };
