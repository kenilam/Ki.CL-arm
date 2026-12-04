import { useMemo } from 'react';
import type { Box } from 'arm/protocol';

import { Fiber, THREE } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

const GREY = new THREE.Color('#808080');
const GLOW = new THREE.Color('#dd861d');
const DARK = new THREE.Color('#000000');

// How long an obstacle stays lit after it was last in a move's way, in milliseconds.
const LIT = 2500;

// Grey, lit orange when it's in a move's way and for as long as a case waits because of it.
const useGlow = ({ id }: Pick<Box, 'id'>) => {
  const { obstructing, refusals } = useHomeContext();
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

    const since = performance.now() - (obstructing.current.get(id) ?? -LIT);

    material.emissive.copy(waited || since < LIT ? GLOW : DARK);
  });

  return material;
};

export { useGlow };
