import { centre, type Hex } from 'arm/grid/hex';
import type { Hub } from 'arm/hub/state';
import * as place from 'arm/hub/room';

/** The obstacles as the station at `hex` plans round them: from its arm's base, which only shifts them. */
const shifted = (hub: Hub, hex: Hex) => {
  const { x, z } = centre(hex);

  // The station plans round the box round each obstacle (D71); its arm's world has them at their own shape.
  return hub.blocks.map(place.enclose).map(({ id, min, max }) => {
    return {
      id,
      min: { x: min.x - x, y: min.y, z: min.z - z },
      max: { x: max.x - x, y: max.y, z: max.z - z },
    };
  });
};

export { shifted };
