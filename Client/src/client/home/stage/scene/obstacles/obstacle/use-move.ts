import type { Box } from 'arm/protocol';

import { useFloorContext } from 'arm/client/home/context';

import { centred } from './centred';

// Sends the obstacles with this one centred at `at` on the floor; the worker keeps only the newest (D68).
const useMove = ({ id }: Pick<Box, 'id'>) => {
  const { hub, obstacles } = useFloorContext();

  return (at: { x: number; z: number }) => {
    hub?.send({
      type: 'block',
      boxes: obstacles.map((one) => {
        return one.id === id ? centred(one, at) : one;
      }),
      moved: true,
    });
  };
};

export { useMove };
