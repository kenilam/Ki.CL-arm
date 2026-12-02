import { PALLET, type Vector } from 'arm/grid/layout';

/** A pallet's edges from above. */
const edges = ([x, , z]: Vector) => {
  return {
    x: [x - PALLET.size[0] / 2, x + PALLET.size[0] / 2],
    z: [z - PALLET.size[2] / 2, z + PALLET.size[2] / 2],
  };
};

export { edges };
