import React from 'react';

import type { Point } from 'arm/protocol';

/** The floor's lights, the one that casts shadows placed from `at`, the floor's middle. */
const Lights: React.FunctionComponent<{ at: Pick<Point, 'x' | 'z'> }> = ({
  at,
}) => {
  return (
    <>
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

export { Lights };
