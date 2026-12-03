import type { Box } from 'arm/protocol';

import { useFloorContext } from 'arm/client/home/context';

import { centred } from './centred';

// Sends this obstacle centred at `at` on the floor; the worker keeps only the newest (D68).
const useMove = ({ id }: Pick<Box, 'id'>) => {
  const { obstacles, place } = useFloorContext();

  return (at: { x: number; z: number }) => {
    const box = obstacles.find((one) => {
      return one.id === id;
    });

    if (box) {
      place(centred(box, at));
    }
  };
};

export { useMove };
