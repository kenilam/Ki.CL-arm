import type { Box } from 'arm/protocol';

import { useFloorContext } from 'arm/client/home/context';

// Sends the obstacles with this one centred at `at` on the floor; the worker keeps only the newest (D68).
const useMove = ({ id }: Pick<Box, 'id'>) => {
  const { hub, obstacles } = useFloorContext();

  return (at: { x: number; z: number }) => {
    const box = obstacles.find((one) => {
      return one.id === id;
    });

    if (!box) {
      return;
    }

    const half = {
      x: (box.max.x - box.min.x) / 2,
      z: (box.max.z - box.min.z) / 2,
    };
    const moved = {
      ...box,
      min: { ...box.min, x: at.x - half.x, z: at.z - half.z },
      max: { ...box.max, x: at.x + half.x, z: at.z + half.z },
    };

    hub?.send({
      type: 'block',
      boxes: obstacles.map((one) => {
        return one.id === id ? moved : one;
      }),
      moved: true,
    });
  };
};

export { useMove };
