import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { DRAG } from 'arm/client/home/stage/scene/constants';

import { useFade } from './use-fade';

const Ground: React.FunctionComponent = () => {
  const { bounds, select } = useHomeContext();
  const fade = useFade({ bounds });

  return (
    <mesh
      onClick={(event) => {
        // A click on the bare floor lets go of the selected obstacle; a drag that turned the view doesn't.
        if (event.delta <= DRAG) {
          select(null);
        }
      }}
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
