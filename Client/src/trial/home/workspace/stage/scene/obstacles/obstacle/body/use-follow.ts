import { useRef, useState } from 'react';

import type { RapierRigidBody } from '@react-three/rapier';

import { Fiber } from 'arm/three';

import type { Solid } from 'arm/trial/home/workspace/context';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';
import { useObstacleContext } from 'arm/trial/home/workspace/stage/scene/obstacles/obstacle/context';

const centre = ({ min, max }: Solid) => {
  return {
    x: (min.x + max.x) / 2,
    y: (min.y + max.y) / 2,
    z: (min.z + max.z) / 2,
  };
};

const useFollow = () => {
  const { obstacles } = useStageContext();
  const { id } = useObstacleContext();
  const body = useRef<RapierRigidBody>(null);
  const [{ x, y, z }] = useState(() => {
    return centre(
      obstacles.current.find((solid) => {
        return solid.id === id;
      })!
    );
  });

  Fiber.useFrame(() => {
    const solid = obstacles.current.find((each) => {
      return each.id === id;
    });

    if (solid) {
      body.current?.setNextKinematicTranslation(centre(solid));
    }
  });

  return { body, position: [x, y, z] as [number, number, number] };
};

export { useFollow };
