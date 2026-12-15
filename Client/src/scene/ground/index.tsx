import React from 'react';

import { useGroundContext } from './context';
import { useFade } from './use-fade';

const Ground: React.FunctionComponent = () => {
  const { bounds } = useGroundContext();
  const fade = useFade({ bounds });

  return (
    <mesh
      position={[
        (bounds.min.x + bounds.max.x) / 2,
        0,
        (bounds.min.z + bounds.max.z) / 2,
      ]}
      receiveShadow
      renderOrder={-1}
      rotation-x={-Math.PI / 2}
    >
      <planeGeometry
        args={[bounds.max.x - bounds.min.x, bounds.max.z - bounds.min.z]}
      />
      <meshStandardMaterial color='#e6e6e6' transparent {...fade} />
    </mesh>
  );
};

export { Ground };
export { GroundProvider } from './context';
