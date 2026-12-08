import { THREE } from 'arm/three';

import { distance } from 'arm/client/home/stage/scene/view/distance';

import type { Goal, Orbit } from './types';

// One frame's ease toward `goal`: round to its heading, onto its centre, and in or out to fit it in the room the panel leaves now, which can change as the panel opens. Whether it's there.
const step = ({
  camera,
  cover,
  ease,
  goal,
  orbit,
  size,
}: {
  camera: THREE.Camera;
  cover: number;
  ease: number;
  goal: Goal;
  orbit: Orbit;
  size: { height: number; width: number };
}) => {
  const offset = new THREE.Spherical().setFromVector3(
    camera.position.clone().sub(orbit.target)
  );
  const left = Math.atan2(
    Math.sin(goal.heading - offset.theta),
    Math.cos(goal.heading - offset.theta)
  );
  // Past the nearest distance, where a small obstacle's fit already stops.
  const far = Math.min(
    THREE.MathUtils.clamp(
      distance({
        cover,
        radius: goal.radius,
        size,
        view: camera as THREE.PerspectiveCamera,
      }),
      orbit.minDistance,
      orbit.maxDistance
    ) / goal.zoom,
    orbit.maxDistance
  );

  offset.theta += left * ease;
  offset.radius += (far - offset.radius) * ease;
  orbit.target.add(goal.at.clone().sub(orbit.target).multiplyScalar(ease));
  camera.position.setFromSpherical(offset).add(orbit.target);
  orbit.update();

  return (
    orbit.target.distanceTo(goal.at) < 0.01 &&
    Math.abs(left) < 0.001 &&
    Math.abs(far - offset.radius) < 0.01
  );
};

export { step };
