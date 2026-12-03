import { useRef } from 'react';

import { Fiber, THREE } from 'arm/three';

import { useFloorContext } from 'arm/client/home/context';

// How fast the view eases onto the obstacle, per second.
const EASE = 5;

type Orbit = { target: THREE.Vector3; update: () => void };
type Goal = { at: THREE.Vector3; heading: number };

const turn = (from: number, to: number) => {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
};

// When an obstacle is selected, its card open, the view glides so the obstacle stands at the middle of the floor's view, and swings round to look at its front, keeping the height it's seen from and how far away. An unturned obstacle's front faces the side the page opens on, and turns with it.
const useFocus = () => {
  const { obstacles, selected } = useFloorContext();
  const goalRef = useRef<Goal | null>(null);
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
        ? {
            at: new THREE.Vector3(
              (box.min.x + box.max.x) / 2,
              (box.min.y + box.max.y) / 2,
              (box.min.z + box.max.z) / 2
            ),
            heading: (box.yaw ?? 0) + Math.PI,
          }
        : null;
    }

    const goal = goalRef.current;

    if (!orbit || !goal) {
      return;
    }

    const ease = Math.min(1, delta * EASE);
    const offset = new THREE.Spherical().setFromVector3(
      camera.position.clone().sub(orbit.target)
    );
    const left = turn(offset.theta, goal.heading);

    offset.theta += left * ease;
    orbit.target.add(goal.at.clone().sub(orbit.target).multiplyScalar(ease));
    camera.position.setFromSpherical(offset).add(orbit.target);
    orbit.update();

    if (orbit.target.distanceTo(goal.at) < 0.01 && Math.abs(left) < 0.001) {
      goalRef.current = null;
    }
  });
};

export { useFocus };
