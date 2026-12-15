import React from 'react';

import { CuboidCollider, RigidBody } from '@react-three/rapier';

import { MATERIAL } from 'arm/trial/home/workspace/stage/scene/materials';

import { useBelt } from './use-belt';

import { Roller } from './roller';
import { Side } from './side';

import { CONVEYOR } from 'arm/trial/home/workspace/context';
import { BELT, ENDS, LENGTH, MIDDLE, SIDES, SOLID } from './constants';

const Conveyor: React.FunctionComponent = () => {
  useBelt();

  return (
    <RigidBody
      type='fixed'
      colliders={false}
      position={[CONVEYOR.x, 0, MIDDLE]}
    >
      <CuboidCollider
        args={[CONVEYOR.width / 2, SOLID / 2, LENGTH / 2]}
        friction={0}
        position={[0, CONVEYOR.height - SOLID / 2, 0]}
      />
      <mesh
        castShadow
        receiveShadow
        material={MATERIAL.housing}
        position-y={CONVEYOR.height - BELT / 2}
      >
        <boxGeometry args={[CONVEYOR.width, BELT, LENGTH]} />
      </mesh>

      {SIDES.map((x) => {
        return <Side key={x} x={x} />;
      })}

      {ENDS.map((end) => {
        return <Roller end={end} key={end} />;
      })}
    </RigidBody>
  );
};

export { Conveyor };
