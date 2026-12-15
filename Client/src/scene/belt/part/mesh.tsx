import React, { type PropsWithChildren } from 'react';

import { MATERIAL } from 'arm/scene/materials';

import { usePartContext } from 'arm/scene/belt/part/context';

const Mesh: React.FunctionComponent<PropsWithChildren> = ({ children }) => {
  const { at, material, turn } = usePartContext();

  return (
    <mesh
      castShadow
      material={MATERIAL[material]}
      position={at}
      receiveShadow
      rotation-x={turn}
    >
      {children}
    </mesh>
  );
};

export { Mesh };
