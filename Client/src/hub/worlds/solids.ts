import type { Box, Solids } from 'arm/protocol';
import { centre, type Hex } from 'arm/grid/hex';
import { near } from 'arm/hub/obstacles';

/** What stands within reach of the arm at `hex`, moved into its frame. */
const solids = ({
  hex,
  ...floor
}: Omit<Solids, 'cases'> & { hex: Hex }): Omit<Solids, 'cases'> => {
  const { x, z } = centre(hex);
  const reached = <Solid extends Box>(boxes: Solid[]) => {
    return boxes
      .filter((one) => {
        return near(hex, [one]);
      })
      .map((one) => {
        return {
          ...one,
          min: { x: one.min.x - x, y: one.min.y, z: one.min.z - z },
          max: { x: one.max.x - x, y: one.max.y, z: one.max.z - z },
        };
      });
  };

  return {
    obstacles: reached(floor.obstacles),
    pallets: reached(floor.pallets),
    belts: reached(floor.belts),
  };
};

export { solids };
