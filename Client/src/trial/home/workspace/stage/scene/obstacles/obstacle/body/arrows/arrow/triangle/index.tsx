import React from 'react';

import { Fiber, THREE } from 'arm/three';

import { useObstacleContext } from 'arm/trial/home/workspace/stage/scene/obstacles/obstacle/context';
import { useNudge } from 'arm/trial/home/workspace/stage/scene/obstacles/use-nudge';

import { useLook } from './use-look';

import { WAYS } from 'arm/trial/home/workspace/stage/scene/obstacles/obstacle/body/arrows/ways';

const TRIANGLE = new THREE.ShapeGeometry(
  new THREE.Shape().moveTo(0, -0.1).lineTo(0.18, 0).lineTo(0, 0.1).closePath()
);

const Triangle: React.FunctionComponent<
  Pick<(typeof WAYS)[number], 'axis'>
> = ({ axis }) => {
  const { id } = useObstacleContext();
  const nudge = useNudge();
  const material = useLook({ axis });
  const { rotation, way } = WAYS.find((each) => {
    return each.axis === axis;
  })!;

  return (
    <mesh
      geometry={TRIANGLE}
      material={material}
      onClick={(event: Fiber.ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        nudge(id, way);
      }}
      onPointerOut={() => {
        return (document.body.style.cursor = '');
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      rotation={rotation}
    />
  );
};

export { Triangle };
