import React from 'react';

import { Fiber } from 'arm/three';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';

import { useDropped } from './use-dropped';
import { usePut } from './use-put';

const OPEN = { x: 1, z: 1.2 };

const Drop: React.FunctionComponent = () => {
  const { asked } = useStageContext();
  const put = usePut();

  Fiber.useFrame(() => {
    for (
      let shape = asked.current.shift();
      shape;
      shape = asked.current.shift()
    ) {
      put(shape, OPEN);
    }
  });

  useDropped(put);

  return null;
};

export { Drop };
