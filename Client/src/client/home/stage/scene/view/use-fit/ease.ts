import { THREE } from 'arm/three';

import type { fit } from 'arm/scene';

type Props = {
  camera: THREE.Camera;
  goal: fit.Goal;
  orbit: { target: THREE.Vector3; update: () => void };
  step: number;
};

// Moves the view a `step` of the way toward the goal, and says whether it has arrived.
const ease = ({ camera, goal, orbit, step }: Props) => {
  const offset = new THREE.Spherical().setFromVector3(
    camera.position.clone().sub(orbit.target)
  );
  const left = Math.atan2(
    Math.sin(goal.theta - offset.theta),
    Math.cos(goal.theta - offset.theta)
  );

  offset.radius += (goal.radius - offset.radius) * step;
  offset.phi += (goal.phi - offset.phi) * step;
  offset.theta += left * step;
  orbit.target.lerp(goal.at, step);
  camera.position.setFromSpherical(offset).add(orbit.target);
  orbit.update();

  return (
    orbit.target.distanceTo(goal.at) < 0.01 &&
    Math.abs(goal.radius - offset.radius) < 0.01 &&
    Math.abs(goal.phi - offset.phi) < 0.001 &&
    Math.abs(left) < 0.001
  );
};

export { ease };
