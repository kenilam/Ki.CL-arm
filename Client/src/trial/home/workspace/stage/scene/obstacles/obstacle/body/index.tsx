import React from 'react';

import { CuboidCollider, RigidBody } from '@react-three/rapier';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';
import { useObstacleContext } from 'arm/trial/home/workspace/stage/scene/obstacles/obstacle/context';

import { Arrows } from './arrows';
import { Block } from './block';
import { Remove } from './remove';
import { useFollow } from './use-follow';

const Body: React.FunctionComponent = () => {
  const { selected } = useStageContext();
  const { id, size } = useObstacleContext();
  const { body, position } = useFollow();

  return (
    <RigidBody
      colliders={false}
      position={position}
      ref={body}
      type='kinematicPosition'
      userData={{ obstacle: id }}
    >
      <CuboidCollider args={[size[0] / 2, size[1] / 2, size[2] / 2]} />
      <Block />

      {selected === id ? (
        <>
          <Arrows />
          <Remove />
        </>
      ) : null}
    </RigidBody>
  );
};

export { Body };
