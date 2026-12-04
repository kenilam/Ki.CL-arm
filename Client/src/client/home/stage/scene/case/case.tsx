import React from 'react';

import { THREE } from 'arm/three';

import { useCaseContext } from 'arm/client/home/stage/scene/case/context';

const TAPE = 0.06;

const TAPED = new THREE.MeshStandardMaterial({
  color: '#b86703',
  roughness: 0.5,
});

const Case: React.FunctionComponent = () => {
  const { cardboard, group, size } = useCaseContext();

  return (
    <group ref={group}>
      <mesh castShadow material={cardboard} receiveShadow>
        <boxGeometry args={size} />
      </mesh>
      <mesh
        castShadow
        material={TAPED}
        position-y={size[1] / 2 + 0.001}
        receiveShadow
      >
        <boxGeometry args={[size[0] + 0.002, 0.002, TAPE]} />
      </mesh>
    </group>
  );
};

export { Case };
