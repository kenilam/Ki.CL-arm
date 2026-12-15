import type { Point } from 'arm/protocol';
import type { THREE } from 'arm/three';

import type { Goal, Orbit } from './types';

// Moves the view by how far the selected walker walked: the camera, the point it orbits and the points an ease fits, so the walker stays where it is on screen and what the visitor did to the view stays (D188).
const follow = ({
  camera,
  goal,
  orbit,
  walked,
}: {
  camera: THREE.Camera;
  goal: Goal | null;
  orbit: Orbit | null;
  walked: THREE.Vector3;
}) => {
  if (!orbit || !walked.lengthSq()) {
    return;
  }

  const by = ({ x, y, z }: Point) => {
    return { x: x + walked.x, y: y + walked.y, z: z + walked.z };
  };

  camera.position.add(walked);
  orbit.target.add(walked);

  if (goal) {
    goal.points = goal.points.map(by);
  }

  orbit.update();
  walked.set(0, 0, 0);
};

export { follow };
