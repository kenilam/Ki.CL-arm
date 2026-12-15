import React from 'react';

import {
  BOARD,
  HEIGHT,
  WIDTH,
  WOOD,
} from 'arm/trial/home/workspace/stage/scene/pallets/pallet/constants';

type Props = { z: number };

const Board: React.FunctionComponent<Props> = ({ z }) => {
  return (
    <mesh
      castShadow
      receiveShadow
      material={WOOD}
      position={[0, HEIGHT - BOARD / 2, z]}
    >
      <boxGeometry args={[WIDTH, BOARD, 0.1]} />
    </mesh>
  );
};

export { Board };
