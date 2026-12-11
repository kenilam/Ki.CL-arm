import { Fiber } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

// How far, in metres, the view's middle moves before it counts as moving.
const MOVED = 1e-3;

// Keeps the floor point at the centre of the view, the orbit's target, for what's placed from outside the canvas, and says when it moves, so the hub hears where the view comes to rest (D187).
const useTrack = () => {
  const { centreRef, viewed } = useHomeContext();

  Fiber.useFrame(({ controls }) => {
    const target = (
      controls as unknown as { target?: { x: number; z: number } } | null
    )?.target;

    if (
      !target ||
      Math.hypot(
        target.x - centreRef.current.x,
        target.z - centreRef.current.z
      ) < MOVED
    ) {
      return;
    }

    centreRef.current = { x: target.x, z: target.z };
    viewed();
  });
};

export { useTrack };
