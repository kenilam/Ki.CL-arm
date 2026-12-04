import React from 'react';

import { MATERIAL } from 'arm/client/home/stage/scene/context';

import { useLineContext } from 'arm/client/home/stage/scene/lines/line/context';
import {
  parts,
  type Part as Spec,
} from 'arm/client/home/stage/scene/lines/line/belt/context';

const Part: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const part = parts(useLineContext()).find((one) => {
    return one.id === id;
  });

  if (!part) {
    return null;
  }

  const [radius, width] = part.size;

  return (
    <mesh
      castShadow
      material={MATERIAL[part.material]}
      position={part.at}
      receiveShadow
      rotation-x={part.roller ? Math.PI / 2 : 0}
    >
      {part.roller ? (
        <cylinderGeometry args={[radius, radius, width, 20]} />
      ) : (
        <boxGeometry args={part.size} />
      )}
    </mesh>
  );
};

export { Part };
