import { useMemo } from 'react';

// Three
import { Fiber, THREE } from 'arm/three';

// Context
import { useStageContext } from 'arm/trial/home/workspace/stage/context';

// Helpers
import { tokenColor } from 'arm/trial/home/workspace/stage/scene/token-color';

const IDLE = new THREE.Color(tokenColor('black-400'));
const HOLDING = new THREE.Color(tokenColor('green-300'));
const STOPPED = new THREE.Color(tokenColor('red-600'));

const useStatus = () => {
  const { joints, stopped } = useStageContext();

  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({ color: IDLE, emissive: IDLE });
  }, []);

  Fiber.useFrame(() => {
    if (stopped) {
      material.emissive.copy(STOPPED);

      return;
    }

    material.emissive.lerpColors(IDLE, HOLDING, joints.current.grip);
  });

  return material;
};

export { useStatus };
