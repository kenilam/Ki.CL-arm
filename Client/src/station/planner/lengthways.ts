import type { Belt } from 'arm/grid/layout';
import type { Case } from 'arm/station/spec';

/**
 * The pad's heading that lays a case's long side along a belt. The pad
 * faces the way `rotation.y` turns, from +z; a belt's heading runs from +x.
 */
const lengthways = (one: Case, belt: Belt) => {
  return one.size[0] > one.size[2] ? -belt.heading : Math.PI / 2 - belt.heading;
};

export { lengthways };
