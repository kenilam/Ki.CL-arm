import { useRef } from 'react';

import { Fiber, type THREE } from 'arm/three';

import {
  type Moving,
  useSceneContext,
} from 'arm/client/home/stage/scene/context';

// A drawing that goes with what's being moved (D121) shifts by as far as the drag has taken it, and stays in place otherwise.
const useFollow = ({ follows }: { follows: (moving: Moving) => boolean }) => {
  const { moving } = useSceneContext();
  const group = useRef<THREE.Group>(null);

  Fiber.useFrame(() => {
    const now = moving.current;

    if (!group.current) {
      return;
    }

    if (!now || !follows(now)) {
      group.current.position.set(0, 0, 0);

      return;
    }

    group.current.position.subVectors(now.at, now.from);
  });

  return group;
};

export { useFollow };
