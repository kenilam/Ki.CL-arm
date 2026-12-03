import React from 'react';

import { FLOOR } from 'arm/hub/room';

import { useFloorContext } from 'arm/client/home/context';

import { DRAG } from 'arm/client/home/stage/scene/context';

const Ground: React.FunctionComponent = () => {
  const { select } = useFloorContext();

  return (
    <mesh
      onClick={(event) => {
        // A click on the bare floor lets go of the selected obstacle; a drag that turned the view doesn't.
        if (event.delta <= DRAG) {
          select(null);
        }
      }}
      receiveShadow
      rotation-x={-Math.PI / 2}
    >
      <planeGeometry args={[FLOOR * 2, FLOOR * 2]} />
      <meshStandardMaterial color='#e6e6e6' />
    </mesh>
  );
};

export { Ground };
