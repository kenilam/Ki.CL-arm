import React from 'react';

import { useFit } from './use-fit';

// The box, zoomed to fit the frame.
const Fit: React.FunctionComponent<{ size: [number, number, number] }> = ({
  size,
}) => {
  useFit(size);

  return (
    <mesh>
      <boxGeometry args={size} />
      <meshStandardMaterial color='#808080' roughness={0.6} />
    </mesh>
  );
};

export { Fit };
