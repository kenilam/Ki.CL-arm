import React from 'react';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';
import { useFigureContext } from 'arm/client/home/stage/scene/obstacles/obstacle/figure/context';

import { Notice } from './notice';

const Person: React.FunctionComponent = () => {
  const { box, handlers } = useObstacleContext();
  const { drawn, place } = useFigureContext();

  return box ? (
    <group {...handlers} ref={place} userData={{ selection: box.id }}>
      <primitive object={drawn.group} />
      <Notice />
    </group>
  ) : null;
};

export { Person };
