import { index, neighbour, opposite } from 'arm/grid/hex';
import type { Target } from 'arm/hub/board';
import type { Hub } from 'arm/hub/state';

import { standing } from './standing';

/**
 * Whether a slot, or the slot facing it across the edge to a neighbouring
 * cell, already holds something: a pallet, a buffer, or a pallet of an
 * arm's own. Two pallets there would stand on one another.
 */
const taken = (hub: Hub, at: Target['at'], except: string) => {
  const places = [
    at,
    { parent: neighbour(at.parent, at.slot), slot: opposite(at.slot) },
  ];

  return places.some((place) => {
    return (
      [...hub.targets.values()].some((target) => {
        return (
          target.id !== except &&
          index(target.at.parent) === index(place.parent) &&
          target.at.slot === place.slot
        );
      }) || standing(hub, place, except)
    );
  });
};

export { taken };
