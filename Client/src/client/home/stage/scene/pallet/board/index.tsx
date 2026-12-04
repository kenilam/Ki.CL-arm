import React from 'react';

import { THREE } from 'arm/three';

import { BOARDS } from 'arm/client/home/stage/scene/pallet/context';

const WOOD = new THREE.MeshStandardMaterial({
  color: '#e39b43',
  roughness: 0.85,
});

const Board: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const board = BOARDS.find(({ at }) => {
    return at.join() === id;
  });

  return board ? (
    <mesh castShadow material={WOOD} position={board.at} receiveShadow>
      <boxGeometry args={board.size} />
    </mesh>
  ) : null;
};

export { Board };
