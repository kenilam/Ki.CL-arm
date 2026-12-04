import React, { useMemo } from 'react';

import * as arm from 'arm/model/arm';
import type { Sensor as Spec } from 'arm/model/description';
import { CONE, RANGE } from 'arm/controller/sensors';

import { THREE } from 'arm/three';

import { ALERT, useSight } from './use-sight';

const UP = new THREE.Vector3(0, 1, 0);

// A sensor, as a small puck in its link's frame facing the way it looks. While something is in its reach it lights red and shows that reach as a faint half sphere.
const Sensor: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const sensor = arm.MODEL.sensors.find((one) => {
    return one.id === id;
  });
  const facing = useMemo(() => {
    return new THREE.Quaternion().setFromUnitVectors(
      UP,
      new THREE.Vector3(...(sensor?.direction ?? [0, 1, 0])).normalize()
    );
  }, [sensor]);
  const { puck, reach } = useSight({ id });

  return sensor ? (
    <group position={sensor.position} quaternion={facing}>
      <mesh material={puck}>
        <cylinderGeometry args={[0.035, 0.035, 0.02, 20]} />
      </mesh>
      <mesh ref={reach} visible={false}>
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
  ) : null;
};

export { Sensor };
