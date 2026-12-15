import type { Extent, World } from 'arm/trial/home/workspace/context/spec';
import {
  extent,
  GRAZE,
  LEVEL,
  shared,
} from 'arm/trial/home/workspace/context/world';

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
