import React from 'react';

import { MATERIAL } from 'arm/client/home/stage/scene/materials';

import { useLineContext } from 'arm/client/home/stage/scene/lines/line/context';
import {
  type Part as Spec,
  parts,
} from 'arm/client/home/stage/scene/lines/line/belt/parts';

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
