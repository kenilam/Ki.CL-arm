import React from 'react';

import { Drei } from 'arm/three';

import { useCentre } from './use-centre';
import { useFocus } from './use-focus';
import { useFov } from './use-fov';
import { useShift } from './use-shift';
import { useTrack } from './use-track';

// On the belt's side, looking across the row of arms.
const OFFSET = { x: 2, y: 8, z: -13 };

const View: React.FunctionComponent = () => {
  const at = useCentre();
  const fov = useFov();

  useShift();
  useFocus();
  useTrack();

  return (
    <>
      <Drei.PerspectiveCamera
        fov={fov}
        makeDefault
        position={[at.x + OFFSET.x, OFFSET.y, at.z + OFFSET.z]}
      />
      <Drei.OrbitControls
        dampingFactor={0.08}
        enableDamping
        makeDefault
        maxDistance={30}
        maxPolarAngle={Math.PI / 2 - 0.05}
        minDistance={3}
        target={[at.x, 0.5, at.z]}
      />
      <ambientLight intensity={0.45} />
      <hemisphereLight args={['#ffffff', '#d9d9d9', 0.6]} />
      <directionalLight
        castShadow
        intensity={1.6}
        position={[at.x + 6, 12, at.z + 8]}
        shadow-bias={-0.0004}
        shadow-blurSamples={16}
        shadow-camera-bottom={-12}
        shadow-camera-far={40}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-mapSize={[2048, 2048]}
        shadow-normalBias={0.02}
        shadow-radius={8}
      />
      <directionalLight intensity={0.4} position={[-5, 3, -4]} />
    </>
  );
};

export { View };
