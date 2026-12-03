import { useMemo } from 'react';

import { Fiber, THREE } from 'arm/three';

import { useFloorContext } from 'arm/client/home/context';

const GREY = new THREE.Color('#808080');
const GLOW = new THREE.Color('#dd861d');
const DARK = new THREE.Color('#000000');

// Grey, lit orange for as long as a case waits because of it.
const useGlow = (id: string) => {
  const { refusals } = useFloorContext();
  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: GREY,
      emissive: DARK,
      roughness: 0.6,
    });
  }, []);

  Fiber.useFrame(() => {
    const waited = [...refusals.current.values()].some((across) => {
      return across.includes(id);
    });

    material.emissive.copy(waited ? GLOW : DARK);
  });

  return material;
};

export { useGlow };
