import { answer, say, type Station } from 'arm/station/state';

import { accepted } from './accepted';
import { again } from './again';
import { backOff } from './back-off';
import { halt } from './halt';

/** Ends the back-off under way, keeping only the part of the path it hasn't retraced. */
const settle = (station: Station) => {
  const { telemetry, backing, trail } = station;
  const passed = telemetry?.revision === backing ? telemetry.step : 0;

  station.trail = trail.slice(0, trail.length - passed);
  station.backing = null;
};

/** The alarm goes off once the arm answers its P0 again, and the warning comes back. */
const calm = (station: Station) => {
  if (station.halted !== 'stuck') {
    return;
  }

  station.halted = null;
  say(station, { type: 'calm' });

  if (station.answering) {
    answer(station, station.answering);
  }
};

/**
 * A P0 (D176): a touch, a sighting the plan didn't know or a stall. Once the
 * planner takes the arm's pose, it plans again from there, its first move
 * slow; otherwise it backs off along the path it came until the planner
 * does. A back-off that meets something stops there, and with the planner
 * still refusing the pose, so does the arm, its alarm on.
 */
const recover = (station: Station) => {
  const backing = station.backing !== null;

  if (backing) {
    settle(station);
  }

  station.planning = null;

  if (accepted(station)) {
    calm(station);

    return again(station);
  }

  if (backing || !backOff(station)) {
    return halt(station);
  }

  calm(station);
};

export { recover };
