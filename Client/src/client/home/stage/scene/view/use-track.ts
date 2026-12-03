import { Fiber } from 'arm/three';

import { useFloorContext } from 'arm/client/home/context';

// Keeps the floor point at the centre of the view, the orbit's target, for what's placed from outside the canvas.
const useTrack = () => {
  const { centreRef } = useFloorContext();

  Fiber.useFrame(({ controls }) => {
    const target = (
      controls as unknown as { target?: { x: number; z: number } } | null
    )?.target;

    if (target) {
      centreRef.current = { x: target.x, z: target.z };
    }
  });
};

export { useTrack };
