import React from 'react';

import { THREE } from 'arm/three';

import { Arm } from 'arm/scene/arm/arm';
import { ArmProvider } from 'arm/scene/arm/context';
import { FRAMES } from 'arm/scene/arm/rest/frames';

const IDLE = new THREE.MeshStandardMaterial({
  color: '#1a1a1a',
  emissive: '#1a1a1a',
});

const sensing = () => {
  return null;
};

// The arm at rest, its light off and its sensors seeing nothing.
const Off: React.FunctionComponent = () => {
  return (
    <ArmProvider frames={FRAMES} light={IDLE} sensing={sensing}>
      <Arm />
    </ArmProvider>
  );
};

export { Off };
