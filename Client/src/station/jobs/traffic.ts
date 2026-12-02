import { ROOM } from 'arm/station/constants';
import type { Station } from 'arm/station/state';

/**
 * Whether a rider on `belt`, other than `except`, is within `ROOM` of `drop`
 * either way, or within `behind` of it coming: only while the belt runs, as
 * a case on a stopped belt isn't coming.
 */
const traffic = (
  station: Station,
  belt: string,
  drop: number,
  behind: number,
  except: string
) => {
  return [...station.riders.values()].some((rider) => {
    return (
      rider.belt === belt &&
      rider.id !== except &&
      rider.distance - drop < ROOM &&
      drop - rider.distance < (station.moving.has(belt) ? behind : ROOM)
    );
  });
};

export { traffic };
