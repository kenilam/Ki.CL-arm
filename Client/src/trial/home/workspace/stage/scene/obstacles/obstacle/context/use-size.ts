import { useState } from 'react';

import type { Solid } from 'arm/trial/home/workspace/context';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';

const useSize = ({ id }: Pick<Solid, 'id'>) => {
  const { obstacles } = useStageContext();

  const [size] = useState(() => {
    const { min, max } = obstacles.current.find((solid) => {
      return solid.id === id;
    })!;

    return [max.x - min.x, max.y - min.y, max.z - min.z] as [
      number,
      number,
      number,
    ];
  });

  return size;
};

export { useSize };
