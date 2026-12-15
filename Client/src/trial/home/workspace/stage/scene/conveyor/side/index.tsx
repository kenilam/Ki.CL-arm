import React from 'react';

import { MATERIAL } from 'arm/trial/home/workspace/stage/scene/materials';

import { Leg } from './leg';

import { CONVEYOR } from 'arm/trial/home/workspace/context';
import {
  LEGS,
  LENGTH,
  RAIL,
} from 'arm/trial/home/workspace/stage/scene/conveyor/constants';

type Props = { x: number };

const Side: React.FunctionComponent<Props> = ({ x }) => {
  return (
    <group position-x={x}>
      <mesh
        castShadow
        receiveShadow
        material={MATERIAL.metal}
        position={[0, CONVEYOR.height + RAIL.lip - RAIL.height / 2, 0]}
      >
        <boxGeometry args={[RAIL.width, RAIL.height, LENGTH]} />
      </mesh>
      {LEGS.map((z) => {
        return <Leg key={z} z={z} />;
      })}
    </group>
  );
};

export { Side };
