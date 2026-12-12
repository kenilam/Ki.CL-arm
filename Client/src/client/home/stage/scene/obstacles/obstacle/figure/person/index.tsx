import React from 'react';

import { BODY } from 'arm/walker';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';
import { useFigureContext } from 'arm/client/home/stage/scene/obstacles/obstacle/figure/context';

import { Notice } from './notice';

// Drawn at a walker's height as added, and scaled whole to its own, so a taller walker is larger rather than stretched (D188).
const Person: React.FunctionComponent = () => {
  const { box, handlers } = useObstacleContext();
  const { drawn, place } = useFigureContext();

  return box ? (
    <group
      {...handlers}
      ref={place}
      scale={(box.max.y - box.min.y) / BODY.height}
      userData={{ selection: box.id }}
    >
      <primitive object={drawn.group} />
      <Notice />
    </group>
  ) : null;
};

export { Person };
