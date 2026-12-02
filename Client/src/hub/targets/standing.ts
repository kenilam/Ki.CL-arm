import { index } from 'arm/grid/hex';
import { on } from 'arm/grid/layout';
import type { Target } from 'arm/hub/board';
import type { Hub } from 'arm/hub/state';

/** Whether a station has its buffer or a pallet of its own on a slot. */
const standing = (hub: Hub, place: Target['at'], except: string) => {
  const found = hub.stations.get(index(place.parent));

  if (!found) {
    return false;
  }

  return (
    found.layout.pallets.some((pallet) => {
      return pallet.id !== except && pallet.side === place.slot;
    }) || on(found.layout.buffer, place.slot)
  );
};

export { standing };
