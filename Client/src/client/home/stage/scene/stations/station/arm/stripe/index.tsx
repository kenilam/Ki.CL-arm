import React from 'react';

import { MATERIAL } from 'arm/client/home/stage/scene/materials';
import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

// A white band round the pedestal marks the arm at a belt's end, which unloads the belt rather than loading it.
const Stripe: React.FunctionComponent = () => {
  const { end } = useStationContext();

  return end ? (
    <mesh material={MATERIAL.stripe} position-y={0.165} receiveShadow>
      <cylinderGeometry args={[0.317, 0.327, 0.05, 40, 1, true]} />
    </mesh>
  ) : null;
};

export { Stripe };
