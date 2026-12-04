import { useRef } from 'react';

import { Fiber, THREE } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

import { clearHeading } from './clear-heading';

// How fast the view eases onto the obstacle, per second.
const EASE = 5;

type Orbit = { target: THREE.Vector3; update: () => void };
type Goal = { at: THREE.Vector3; heading: number };

// When an obstacle is selected, its card open, the view glides so the obstacle stands at the middle of the floor's view, keeping the height and distance it's seen from. If something would hide it there, the view also turns the shorter way round to the nearest heading where nothing does, or where the least of it is hidden when no heading is clear.
const useFocus = () => {
  const { obstacles, selected } = useHomeContext();
  const goalRef = useRef<Goal | null>(null);
  // Only a new selection moves the view; the obstacle moving under a drag doesn't.
  const focusedRef = useRef<string | null>(null);

  Fiber.useFrame(({ camera, controls, scene }, delta) => {
    const orbit = controls as unknown as Orbit | null;

    if (orbit && selected !== focusedRef.current) {
      const box = obstacles.find(({ id }) => {
        return id === selected;
      });
      const offset = new THREE.Spherical().setFromVector3(
        camera.position.clone().sub(orbit.target)
      );
      const at = box
        ? new THREE.Vector3(
            (box.min.x + box.max.x) / 2,
            (box.min.y + box.max.y) / 2,
            (box.min.z + box.max.z) / 2
          )
        : null;

      focusedRef.current = selected;
      goalRef.current =
        box && at
          ? {
              at,
              heading: clearHeading({
                view: { camera, scene },
                centre: at,
                offset,
                box,
              }),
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
    const left = Math.atan2(
      Math.sin(goal.heading - offset.theta),
      Math.cos(goal.heading - offset.theta)
    );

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
