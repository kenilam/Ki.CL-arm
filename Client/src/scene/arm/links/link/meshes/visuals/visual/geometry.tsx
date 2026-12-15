import React from 'react';

import type { Visual } from 'arm/model/description';

type Visuals = { [K in Visual['type']]: Extract<Visual, { type: K }> };

type Geometries = {
  [K in keyof Visuals]: (visual: Visuals[K]) => React.ReactElement;
};

type Props<K extends keyof Visuals> = { visual: Visuals[K] & { type: K } };

const GEOMETRIES: Geometries = {
  box: ({ size }) => {
    return <boxGeometry args={size} />;
  },
  sphere: ({ radius }) => {
    return <sphereGeometry args={[radius, 24, 16]} />;
  },
  cylinder: ({ length, radius }) => {
    return <cylinderGeometry args={[radius, radius, length, 32]} />;
  },
};

// three's cylinder stands on its y axis and URDF's on z, so it turns a quarter about x.
const Geometry = <K extends keyof Visuals>({ visual }: Props<K>) => {
  return GEOMETRIES[visual.type](visual);
};

export { Geometry };
