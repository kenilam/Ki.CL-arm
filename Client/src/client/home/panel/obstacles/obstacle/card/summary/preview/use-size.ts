import { useMemo } from 'react';

import { type Size } from 'arm/client/home/shapes';
import { useHomeContext } from 'arm/client/home/context';

import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';

const useSize = (): Size => {
  const { id } = useObstacleContext();
  const box = useHomeContext().obstacles.find((one) => {
    return one.id === id;
  });
  const w = box ? box.max.x - box.min.x : 1;
  const h = box ? box.max.y - box.min.y : 1;
  const d = box ? box.max.z - box.min.z : 1;

  return useMemo(() => {
    return [w, h, d];
  }, [w, h, d]);
};

export { useSize };
