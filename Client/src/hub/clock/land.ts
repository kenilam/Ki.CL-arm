import type { Hex } from 'arm/grid/hex';
import { beside } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';
import type { Rider } from 'arm/station/events';

/** A case an arm set on a belt rides it from where it was set down, never past either end. */
const land = (hub: Hub, hex: Hex, rider: Rider) => {
  const found = hub.floor.find((each) => {
    return each.id === rider.belt;
  });

  if (!found) {
    return;
  }

  const { distance, ...rest } = rider;

  hub.riders.get(found.id)!.push({
    ...rest,
    at: Math.min(
      found.end,
      Math.max(found.start, beside(found, hex).along + distance)
    ),
  });
};

export { land };
