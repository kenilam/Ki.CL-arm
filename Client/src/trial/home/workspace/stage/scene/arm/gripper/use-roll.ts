import { useRef } from 'react';

// Three
import { Fiber, THREE } from 'arm/three';

// Context
import { useStageContext } from 'arm/trial/home/workspace/stage/context';

const useRoll = () => {
  const { joints } = useStageContext();

  const roll = useRef<THREE.Group>(null);

  /*
   * The tool axis is the wrist's +z, pointing down. Turning about it by `a`
   * turns the pad's heading by `-a`, so the roll is applied negated.
   */
  Fiber.useFrame(() => {
    roll.current?.rotation.set(0, 0, -joints.current.roll);
  });

  return roll;
};

export { useRoll };
