import { useMemo, useRef } from 'react';

import * as arm from 'arm/model/arm';
import type { Sensor } from 'arm/model/description';
import { RANGE } from 'arm/controller/constants';

import { Fiber, THREE } from 'arm/three';

import { useArmContext } from 'arm/client/home/stage/scene/arm/context';

const IDLE = new THREE.Color('#000000');
const ALERT = new THREE.Color('#ce6565');

const useSight = ({ id }: Pick<Sensor, 'id'>) => {
  const { sensing } = useArmContext();
  const index = arm.MODEL.sensors.findIndex((sensor) => {
    return sensor.id === id;
  });
  const puck = useMemo(() => {
    return new THREE.MeshStandardMaterial({ color: IDLE, emissive: IDLE });
  }, []);
  const reach = useRef<THREE.Mesh>(null);

  Fiber.useFrame(() => {
    const distance = sensing()?.[index] ?? Infinity;
    const seeing = distance <= RANGE;

    puck.emissive.copy(seeing ? ALERT : IDLE);

    if (reach.current) {
      reach.current.visible = seeing;
    }
  });

  return { puck, reach };
};

export { ALERT, useSight };
