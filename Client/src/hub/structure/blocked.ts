import type { Joints } from 'arm/protocol';
import { centre, type Hex } from 'arm/grid/hex';
import * as room from 'arm/hub/room';
import type { Hub } from 'arm/hub/state';

// An arm can't stand under an obstacle, nor be set down with an obstacle through it: one over the cell's middle, where its base goes, or one it would meet there as it's posed now.
const blocked = (
  hub: Pick<Hub, 'blocks'>,
  { hex, joints }: { hex: Hex; joints: Joints | null }
) => {
  const { x, z } = centre(hex);

  return hub.blocks.some((box) => {
    const { max, min } = room.enclose(box);

    return (
      (min.x <= x && x <= max.x && min.z <= z && z <= max.z) ||
      room.posed({ stations: [{ hex, joints }] }, box).length > 0
    );
  });
};

export { blocked };
