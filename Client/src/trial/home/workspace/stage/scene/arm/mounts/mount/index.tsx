import React from 'react';

import { THREE } from 'arm/three';

import { ALERT, useSight } from './use-sight';

import {
  CONE,
  RANGE,
  SENSORS,
  type Sensor,
} from 'arm/trial/home/workspace/context';

const UP = new THREE.Vector3(0, 1, 0);

type Props = Pick<Sensor, 'id'>;

const Mount: React.FunctionComponent<Props> = ({ id }) => {
  const { direction, position } = SENSORS.find((sensor) => {
    return sensor.id === id;
  })!;
  const { puck, view } = useSight(id);

  return (
    <group
      position={position}
      quaternion={new THREE.Quaternion().setFromUnitVectors(
        UP,
        new THREE.Vector3(...direction).normalize()
      )}
    >
      <mesh material={puck}>
        <cylinderGeometry args={[0.035, 0.035, 0.02, 20]} />
      </mesh>
      <mesh ref={view} visible={false}>
        <sphereGeometry args={[RANGE, 24, 12, 0, Math.PI * 2, 0, CONE]} />
        <meshBasicMaterial
          color={ALERT}
          depthWrite={false}
          opacity={0.08}
          side={THREE.DoubleSide}
          transparent
        />
      </mesh>
    </group>
  );
};

export { Mount };
