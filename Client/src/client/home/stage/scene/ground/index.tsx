import React from 'react';

import { FLOOR } from 'arm/hub/room';

const Ground: React.FunctionComponent = () => {
  return (
    <mesh receiveShadow rotation-x={-Math.PI / 2}>
      <planeGeometry args={[FLOOR * 2, FLOOR * 2]} />
      <meshStandardMaterial color='#e6e6e6' />
    </mesh>
  );
};

export { Ground };
