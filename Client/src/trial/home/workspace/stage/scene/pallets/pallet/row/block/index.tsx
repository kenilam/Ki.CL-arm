import React from 'react';

import {
  BLOCK,
  BOARD,
  WOOD,
} from 'arm/trial/home/workspace/stage/scene/pallets/pallet/constants';

type Props = { x: number };

const Block: React.FunctionComponent<Props> = ({ x }) => {
  return (
    <mesh
      castShadow
      receiveShadow
      material={WOOD}
      position={[x, BOARD + BLOCK / 2, 0]}
    >
      <boxGeometry args={[0.1, BLOCK, 0.1]} />
    </mesh>
  );
};

export { Block };
