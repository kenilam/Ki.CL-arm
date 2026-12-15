import React from 'react';

import { MATERIAL } from 'arm/trial/home/workspace/stage/scene/materials';

import { QUARTER } from 'arm/trial/home/workspace/stage/scene/arm/fore/constants';

type Props = { x: number };

const Motor: React.FunctionComponent<Props> = ({ x }) => {
  return (
    <mesh
      castShadow
      receiveShadow
      material={MATERIAL.housing}
      position={[x, 0.03, -0.34]}
      rotation-x={QUARTER}
    >
      <cylinderGeometry args={[0.04, 0.04, 0.08, 20]} />
    </mesh>
  );
};

export { Motor };
