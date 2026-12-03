import React from 'react';

import { Geometry, type Shape } from 'arm/client/home/context';

import { useFit } from './use-fit';

// The box, zoomed to fit the frame.
const Fit: React.FunctionComponent<{
  shape: Shape;
  size: [number, number, number];
}> = ({ shape, size }) => {
  useFit(size);

  return (
    <mesh>
      <Geometry shape={shape} size={size} />
      <meshStandardMaterial color='#808080' roughness={0.6} />
    </mesh>
  );
};

export { Fit };
