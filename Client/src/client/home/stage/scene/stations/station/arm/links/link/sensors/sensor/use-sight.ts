import { useMemo, useRef } from 'react';

import * as arm from 'arm/model/arm';
import type { Sensor } from 'arm/model/description';
import { RANGE } from 'arm/controller/sensors';

import { Fiber, THREE } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

const IDLE = new THREE.Color('#000000');
const ALERT = new THREE.Color('#ce6565');

// The puck's material, red while the arm reports something in the sensor's reach, and its reach, shown only then.
const useSight = ({ id }: Pick<Sensor, 'id'>) => {
  const { telemetry } = useHomeContext();
  const { station } = useStationContext();
  const index = arm.MODEL.sensors.findIndex((sensor) => {
    return sensor.id === id;
  });
  const puck = useMemo(() => {
    return new THREE.MeshStandardMaterial({ color: IDLE, emissive: IDLE });
  }, []);
  const reach = useRef<THREE.Mesh>(null);

  Fiber.useFrame(() => {
    const distance =
      telemetry.current.get(station.arm)?.sensors[index] ?? Infinity;
    const seeing = distance <= RANGE;

    puck.emissive.copy(seeing ? ALERT : IDLE);

    if (reach.current) {
      reach.current.visible = seeing;
    }
  });

  return { puck, reach };
};

export { ALERT, useSight };
