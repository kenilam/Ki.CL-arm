import React from 'react';

import type { Fiber } from 'arm/three';

import { DRAG } from 'arm/trial/home/workspace/context';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';
import { useObstacleContext } from 'arm/trial/home/workspace/stage/scene/obstacles/obstacle/context';

import { useGlow } from './use-glow';

const Block: React.FunctionComponent = () => {
  const { select, selected } = useStageContext();
  const { id, size } = useObstacleContext();
  const material = useGlow();

  const pick = (event: Fiber.ThreeEvent<MouseEvent>) => {
    event.stopPropagation();

    // A drag to turn the view that ends on it isn't a click on it.
    if (event.delta <= DRAG) {
      select(selected === id ? null : id);
    }
  };

  return (
    <mesh
      castShadow
      material={material}
      onClick={pick}
      onPointerOut={() => {
        return (document.body.style.cursor = '');
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      receiveShadow
    >
      <boxGeometry args={size} />
    </mesh>
  );
};

export { Block };
