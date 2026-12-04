import React from 'react';

import { MATERIAL } from 'arm/client/home/stage/scene/context';

import { BOARDS } from 'arm/client/home/stage/scene/context/pallet/context';

const Board: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const board = BOARDS.find(({ at }) => {
    return at.join() === id;
  });

  return board ? (
    <mesh castShadow material={MATERIAL.wood} position={board.at} receiveShadow>
      <boxGeometry args={board.size} />
    </mesh>
  ) : null;
};

export { Board };
