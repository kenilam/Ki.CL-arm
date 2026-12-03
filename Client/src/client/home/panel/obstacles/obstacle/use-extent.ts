import type { Box } from 'arm/protocol';

import { useFloorContext } from 'arm/client/home/context';

// The obstacle's width, height and depth, in metres.
const useExtent = ({ id }: Pick<Box, 'id'>): [number, number, number] => {
  const box = useFloorContext().obstacles.find((one) => {
    return one.id === id;
  });

  return box
    ? [box.max.x - box.min.x, box.max.y - box.min.y, box.max.z - box.min.z]
    : [1, 1, 1];
};

export { useExtent };
