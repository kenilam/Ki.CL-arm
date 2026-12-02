import React, { useMemo } from 'react';

import * as arm from 'arm/model/arm';
import type { Sensor } from 'arm/model/description';

import { THREE } from 'arm/three';

const UP = new THREE.Vector3(0, 1, 0);
const IDLE = new THREE.Color('#000000');
const PUCK = new THREE.MeshStandardMaterial({ color: IDLE, emissive: IDLE });

// A sensor, as a small puck in its link's frame facing the way it looks.
const Mount: React.FunctionComponent<Pick<Sensor, 'id'>> = ({ id }) => {
  const sensor = arm.MODEL.sensors.find((one) => {
    return one.id === id;
  });
  const facing = useMemo(() => {
    return new THREE.Quaternion().setFromUnitVectors(
      UP,
      new THREE.Vector3(...(sensor?.direction ?? [0, 1, 0])).normalize()
    );
  }, [sensor]);

  return sensor ? (
    <mesh material={PUCK} position={sensor.position} quaternion={facing}>
      <cylinderGeometry args={[0.035, 0.035, 0.02, 20]} />
    </mesh>
  ) : null;
};

export { Mount };
