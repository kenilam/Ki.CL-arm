import { extent, GRAZE, LEVEL, shared } from 'arm/station/world';
import type { Extent, World } from 'arm/station/spec';

/** The `reserved` cases, still to be picked up, that a case standing in `box` would bury. */
const buries = (state: World, reserved: string[], box: Extent) => {
  return reserved.filter((other) => {
    const kept = state.cases[other];

    return (
      kept &&
      shared(box, extent(kept)) > GRAZE &&
      box.min.y > extent(kept).max.y - LEVEL
    );
  });
};

export { buries };
