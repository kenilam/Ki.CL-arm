import { useMemo } from 'react';

import { Fiber, THREE } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

const IDLE = new THREE.Color('#1a1a1a');
const HOLDING = new THREE.Color('#4ac290');
const STOPPED = new THREE.Color('#ce6565');

const useStatus = () => {
  const { drawn, troubles } = useHomeContext();
  const { station } = useStationContext();

  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({ color: IDLE, emissive: IDLE });
  }, []);

  Fiber.useFrame(() => {
    if (troubles.read().get(station.arm)?.states.has('stop')) {
      material.emissive.copy(STOPPED);

      return;
    }

    material.emissive.lerpColors(
      IDLE,
      HOLDING,
      drawn.current.get(station.arm)?.grip ?? 0
    );
  });

  return material;
};

export { useStatus };
