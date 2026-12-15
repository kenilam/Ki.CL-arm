import type { Waypoint } from 'arm/trial/home/workspace/context/motion';

const ending = (waypoints: Waypoint[], action: Waypoint['action']) => {
  return waypoints.map((waypoint, step) => {
    return step === waypoints.length - 1 ? { ...waypoint, action } : waypoint;
  });
};

export { ending };
