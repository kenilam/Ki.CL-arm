import React, { type PropsWithChildren } from 'react';

import { MATERIAL } from 'arm/client/home/stage/scene/materials';

import { usePartContext } from 'arm/client/home/stage/scene/lines/line/belt/part/context';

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
