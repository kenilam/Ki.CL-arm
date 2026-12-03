import type { Station } from 'arm/station/state';

/** How many pallets this arm may still pick up in the current period. */
const remaining = (station: Station) => {
  return (
    station.limit.targets -
    station.pickups.filter(({ at }) => {
      return station.clock - at < station.limit.period;
    }).length
  );
};

export { remaining };
