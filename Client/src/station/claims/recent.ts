import type { Station } from 'arm/station/state';

/** Whether this arm already picked pallet `id` up this period: taking it back, for cases clicked since it went back, isn't another pickup. */
const recent = (station: Station, id: string) => {
  return station.pickups.some((pickup) => {
    return pickup.id === id && station.clock - pickup.at < station.limit.period;
  });
};

export { recent };
