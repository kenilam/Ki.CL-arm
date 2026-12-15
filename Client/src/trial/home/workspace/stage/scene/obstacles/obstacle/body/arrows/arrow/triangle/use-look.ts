import { useMemo } from 'react';

import { Fiber, THREE } from 'arm/three';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';
import { useObstacleContext } from 'arm/trial/home/workspace/stage/scene/obstacles/obstacle/context';

import { WAYS } from 'arm/trial/home/workspace/stage/scene/obstacles/obstacle/body/arrows/ways';

import { tokenColor } from 'arm/trial/home/workspace/stage/scene/token-color';

const IDLE = { color: new THREE.Color(tokenColor('white-900')), opacity: 0.6 };
const ACTIVE = {
  color: new THREE.Color(tokenColor('green-400')),
  opacity: 0.95,
};

const LIT = 250;

const useLook = ({ axis }: Pick<(typeof WAYS)[number], 'axis'>) => {
  const { moving } = useStageContext();
  const { id } = useObstacleContext();
  const { way } = WAYS.find((each) => {
    return each.axis === axis;
  })!;

  const material = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      ...IDLE,
      color: IDLE.color.clone(),
      depthWrite: false,
      side: THREE.DoubleSide,
      transparent: true,
    });
  }, []);

  Fiber.useFrame(() => {
    const last = moving.current;
    const recent = last?.id === id && performance.now() - last.at < LIT;
    const active =
      recent &&
      Math.sign(last.by.x) === way.x &&
      Math.sign(last.by.y) === way.y &&
      Math.sign(last.by.z) === way.z;
    const look = active ? ACTIVE : IDLE;

    material.setValues(look);
  });

  return material;
};

export { useLook };
