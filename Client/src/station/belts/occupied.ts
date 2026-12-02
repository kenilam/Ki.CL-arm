import type { Point } from 'arm/protocol';
import { ROOM } from 'arm/station/constants';
import type { Station } from 'arm/station/state';

/** Whether a case stands within `ROOM` of `point` on the floor. */
const occupied = (station: Station, point: Pick<Point, 'x' | 'z'>) => {
  return Object.values(station.cases).some((one) => {
    return Math.hypot(one.at.x - point.x, one.at.z - point.z) < ROOM;
  });
};

export { occupied };
