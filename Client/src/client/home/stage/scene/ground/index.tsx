import React from 'react';

const SIZE = 40;

const Ground: React.FunctionComponent = () => {
  return (
    <mesh receiveShadow rotation-x={-Math.PI / 2}>
      <planeGeometry args={[SIZE, SIZE]} />
      <meshStandardMaterial color='#e6e6e6' />
    </mesh>
  );
};

export { Ground };
