import { THREE } from 'arm/three';

import { aim } from 'arm/client/home/stage/scene/view/aim';

import type { Goal, Orbit } from './types';

// One frame's ease toward `goal`: round to its heading, and onto where it aims and in or out to fit its points in the room the panel leaves now, which can change as the panel opens (D220). Whether it's there.
const step = ({
  camera,
  ease,
  goal,
  orbit,
  insets,
  size,
}: {
  camera: THREE.Camera;
  ease: number;
  goal: Goal;
  orbit: Orbit;
  insets: Parameters<typeof aim>[0]['insets'];
  size: { height: number; width: number };
}) => {
  const offset = new THREE.Spherical().setFromVector3(
    camera.position.clone().sub(orbit.target)
  );
  const left = Math.atan2(
    Math.sin(goal.heading - offset.theta),
    Math.cos(goal.heading - offset.theta)
  );
  const { at, radius } = aim({
    phi: offset.phi,
    points: goal.points,
    insets,
    size,
    theta: goal.heading,
    view: camera as THREE.PerspectiveCamera,
  });
  const far = THREE.MathUtils.clamp(
    radius,
    orbit.minDistance,
    orbit.maxDistance
  );

  offset.theta += left * ease;
  offset.radius += (far - offset.radius) * ease;
  orbit.target.add(at.clone().sub(orbit.target).multiplyScalar(ease));
  camera.position.setFromSpherical(offset).add(orbit.target);
  orbit.update();

  return (
    orbit.target.distanceTo(at) < 0.01 &&
    Math.abs(left) < 0.001 &&
    Math.abs(far - offset.radius) < 0.01
  );
};

export { step };
