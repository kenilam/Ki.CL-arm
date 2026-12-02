import type { Waypoint } from 'arm/station/spec';

/** Marks the last of `waypoints` with `action`. */
const ending = (waypoints: Waypoint[], action: Waypoint['action']) => {
  return waypoints.map((waypoint, step) => {
    return step === waypoints.length - 1 ? { ...waypoint, action } : waypoint;
  });
};

export { ending };
