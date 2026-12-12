import type { THREE } from 'arm/three';

import type { Goal, Orbit } from './types';

// Moves the view by how far the selected walker walked: the camera, the point it orbits and where an ease is heading, so the walker stays where it is on screen and what the visitor did to the view stays (D188).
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

  camera.position.add(walked);
  orbit.target.add(walked);
  goal?.at.add(walked);
  orbit.update();
  walked.set(0, 0, 0);
};

export { follow };
