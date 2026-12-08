import React from 'react';

import * as arm from 'arm/model/arm';
import * as chain from 'arm/model/description/chain';
import * as kinematics from 'arm/model/kinematics';

import { THREE } from 'arm/three';

import * as Drawn from 'arm/client/home/stage/scene/arm';

const FRAMES = {
  current: chain.frames({
    description: arm.MODEL,
    values: arm.values(kinematics.HOME),
  }),
};

const IDLE = new THREE.MeshStandardMaterial({
  color: '#1a1a1a',
  emissive: '#1a1a1a',
});

const sensing = () => {
  return null;
};

// The arm at rest, its light off and its sensors seeing nothing.
const Arm: React.FunctionComponent = () => {
  return (
    <Drawn.ArmProvider frames={FRAMES} light={IDLE} sensing={sensing}>
      <Drawn.Arm />
    </Drawn.ArmProvider>
  );
};

export { Arm };
