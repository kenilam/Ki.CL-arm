import React from 'react';

import { RANGE } from 'arm/controller/constants';
import * as arm from 'arm/model/arm';

import { THREE } from 'arm/three';

import { Arm } from 'arm/scene/arm/arm';
import { ArmProvider } from 'arm/scene/arm/context';
import { FRAMES } from 'arm/scene/arm/rest/frames';

const LIT = new THREE.MeshStandardMaterial({
  color: '#1a1a1a',
  emissive: '#4ac290',
});

const SEEING = ['fore-right', 'fore-top', 'wrist'];

const READINGS = arm.MODEL.sensors.map(({ id }) => {
  return SEEING.includes(id) ? RANGE / 2 : Infinity;
});

const sensing = () => {
  return READINGS;
};

// The arm at rest with its light on, as when it holds a case, and a few of its sensors seeing something.
const On: React.FunctionComponent = () => {
  return (
    <ArmProvider frames={FRAMES} light={LIT} sensing={sensing}>
      <Arm />
    </ArmProvider>
  );
};

export { On };
