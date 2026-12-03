import { useRef } from 'react';

import { Fiber, THREE } from 'arm/three';

import { useFloorContext } from 'arm/client/home/context';

// How fast the view eases onto the obstacle, per second.
const EASE = 5;

type Orbit = { target: THREE.Vector3; update: () => void };

// When an obstacle is selected, its card open, the view glides so the obstacle stands at the middle of the floor's view, keeping the angle it's seen from.
const useFocus = () => {
  const { obstacles, selected } = useFloorContext();
  const goalRef = useRef<THREE.Vector3 | null>(null);
  // Only a new selection moves the view; the obstacle moving under a drag doesn't.
  const focusedRef = useRef<string | null>(null);

  Fiber.useFrame(({ camera, controls }, delta) => {
    const orbit = controls as unknown as Orbit | null;

    if (selected !== focusedRef.current) {
      const box = obstacles.find(({ id }) => {
        return id === selected;
      });

      focusedRef.current = selected;
      goalRef.current = box
        ? new THREE.Vector3(
            (box.min.x + box.max.x) / 2,
            (box.min.y + box.max.y) / 2,
            (box.min.z + box.max.z) / 2
          )
        : null;
    }

    const goal = goalRef.current;

    if (!orbit || !goal) {
      return;
    }

    const step = goal
      .clone()
      .sub(orbit.target)
      .multiplyScalar(Math.min(1, delta * EASE));

    orbit.target.add(step);
    camera.position.add(step);
    orbit.update();

    if (orbit.target.distanceTo(goal) < 0.01) {
      goalRef.current = null;
    }
  });
};

export { useFocus };
