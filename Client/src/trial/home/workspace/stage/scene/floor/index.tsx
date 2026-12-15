import React from 'react';

// Physics
import { CuboidCollider, RigidBody } from '@react-three/rapier';

// Three
import { Fiber } from 'arm/three';

// Context
import { useStageContext } from 'arm/trial/home/workspace/stage/context';

// Constants
import { DRAG } from 'arm/trial/home/workspace/context';

// Helpers
import { tokenColor } from 'arm/trial/home/workspace/stage/scene/token-color';

const SIZE = 10;

/** The cell floor: what a dropped case lands on. Clicking it lets go of the selected obstacle. */
const Floor: React.FunctionComponent = () => {
  const { select } = useStageContext();

  const release = (event: Fiber.ThreeEvent<MouseEvent>) => {
    if (event.delta <= DRAG) {
      select(null);
    }
  };

  return (
    <RigidBody type='fixed' colliders={false}>
      <CuboidCollider
        args={[SIZE / 2, 0.05, SIZE / 2]}
        position={[0, -0.05, 0]}
      />
      <mesh onClick={release} receiveShadow rotation-x={-Math.PI / 2}>
        <planeGeometry args={[SIZE, SIZE]} />
        <meshStandardMaterial color={tokenColor('black-50')} />
      </mesh>
    </RigidBody>
  );
};

export { Floor };
