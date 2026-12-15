import { useMemo } from 'react';

import { Fiber, THREE } from 'arm/three';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';
import { useObstacleContext } from 'arm/trial/home/workspace/stage/scene/obstacles/obstacle/context';

import { tokenColor } from 'arm/trial/home/workspace/stage/scene/token-color';

const GREY = new THREE.Color(tokenColor('black-200'));
const GLOW = new THREE.Color(tokenColor('orange-400'));
const DARK = new THREE.Color(tokenColor('black-pure'));

const LIT = 2500;

const useGlow = () => {
  const { obstructing, parked } = useStageContext();
  const { id } = useObstacleContext();

  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: GREY,
      emissive: DARK,
      roughness: 0.6,
    });
  }, []);

  Fiber.useFrame(() => {
    const since = performance.now() - (obstructing.current.get(id) ?? -LIT);
    // Lit while a case waits on it, so what's in the way stays plain.
    const waited = [...parked.current.values()].some((across) => {
      return across.includes(id);
    });

    material.emissive.copy(since < LIT || waited ? GLOW : DARK);
  });

  return material;
};

export { useGlow };
