import { Fiber } from 'arm/three';

import { useSceneContext } from 'arm/client/home/stage/scene/context';
import { useFigureContext } from 'arm/client/home/stage/scene/obstacles/obstacle/figure/context';

// Adds how far the figure was drawn walking each frame to what the view follows (D188).
const useFollow = () => {
  const { walkedRef } = useSceneContext();
  const { stepRef } = useFigureContext();

  Fiber.useFrame(() => {
    walkedRef.current.add(stepRef.current);
  });
};

export { useFollow };
