import React from 'react';

import { ArmProvider } from './context';
import { Links } from './links';

// URDF is z up and the floor y up: x, y, z of the floor are the URDF's y, z, x.
const BASIS = [0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1];

const Arm: React.FunctionComponent = () => {
  return (
    <ArmProvider>
      <group
        matrixAutoUpdate={false}
        onUpdate={(group) => {
          group.matrix.set(...(BASIS as Parameters<typeof group.matrix.set>));
        }}
      >
        <Links />
      </group>
    </ArmProvider>
  );
};

export { Arm };
