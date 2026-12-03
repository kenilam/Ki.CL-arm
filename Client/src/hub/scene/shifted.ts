import { centre, type Hex } from 'arm/grid/hex';
import type { Hub } from 'arm/hub/state';
import * as place from 'arm/hub/room';

/** The obstacles as the arm in `hex` sees them: from its base, which only shifts them. */
const shifted = (hub: Hub, hex: Hex) => {
  const { x, z } = centre(hex);

  // A turned obstacle reaches the arms as the box round it (D71, until step 5).
  return hub.blocks.map(place.enclose).map(({ id, min, max }) => {
    return {
      id,
      min: { x: min.x - x, y: min.y, z: min.z - z },
      max: { x: max.x - x, y: max.y, z: max.z - z },
    };
  });
};

export { shifted };
