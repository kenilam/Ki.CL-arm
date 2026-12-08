import React from 'react';

import type { Visual } from 'arm/model/description';

// three's cylinder stands on its y axis and URDF's on z, so it turns a quarter about x.
const Geometry: React.FunctionComponent<{ visual: Visual }> = ({ visual }) => {
  if (visual.type === 'box') {
    return <boxGeometry args={visual.size} />;
  }

  if (visual.type === 'sphere') {
    return <sphereGeometry args={[visual.radius, 24, 16]} />;
  }

  return (
    <cylinderGeometry
      args={[visual.radius, visual.radius, visual.length, 32]}
    />
  );
};

export { Geometry };
