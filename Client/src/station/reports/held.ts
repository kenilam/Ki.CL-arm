import type { Report } from 'arm/protocol';
import { fail, giveWay, letGo, recover, stuck } from 'arm/station/jobs';
import { answer, type Station } from 'arm/station/state';

/**
 * The arm stopped by itself: a P0 (D176). What its sensors saw, or the
 * obstacles it touched, go into the picture, so the planner counts them.
 * A pick that found no case under the pad is answered the same way, once
 * the cases have come to rest. Anything during a back-off stops it where
 * it is. A stop for a walker waits for the arm's sensors to read clear
 * (D188). A takeover after a drop met nothing, so it counts nothing, and
 * its badge has no log line, since the floor says it once (D209).
 */
const held = (station: Station, report: Extract<Report, { type: 'held' }>) => {
  if (report.cause !== 'sensor') {
    return;
  }

  if (report.seen.includes('takeover')) {
    answer(station, { key: 'takeover', repeat: true });

    return recover(station);
  }

  // A touch names what it met, a pick that found no case under the pad names nothing, and a sighting is the obstacles alone.
  const kind = (
    ['contact', 'missed', 'stall', 'dropped', 'late'] as const
  ).find((one) => {
    return report.seen.includes(one);
  });
  const obstacles = report.seen.filter((seen) => {
    return seen !== kind;
  });
  const walkers = obstacles.filter((id) => {
    return station.walkers.some((one) => {
      return one.id === id;
    });
  });

  if (walkers.length) {
    return giveWay(station, obstacles, walkers);
  }

  if (station.policy && station.holding && !report.holding) {
    letGo(station);
  }

  if (station.backing !== null) {
    return recover(station);
  }

  // Only the policy lets a case go in the air or runs out of time (D293, D393).
  if (report.seen.includes('stall') && !station.policy) {
    return stuck(station);
  }

  obstacles.forEach((id) => {
    return station.sensed.add(id);
  });

  answer(station, {
    key: kind === 'stall' ? 'stalled' : (kind ?? 'held'),
    values: { obstacles },
  });

  if (station.policy) {
    fail(station);
  }

  recover(station);
};

export { held };
