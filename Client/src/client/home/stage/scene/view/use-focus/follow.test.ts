import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { THREE } from 'arm/three';

import { follow } from './follow';

const orbit = () => {
  return {
    maxDistance: 40,
    minDistance: 3,
    target: new THREE.Vector3(1, 0, 2),
    update: () => {},
  };
};

describe('following a selected walker (D188)', () => {
  test('moves the camera, the point it orbits and the boxes an ease fits by how far the walker walked, so the view keeps its turn and distance, then clears what it walked', () => {
    const camera = new THREE.PerspectiveCamera();
    const view = orbit();
    const goal = {
      boxes: [
        {
          id: 'walker',
          min: { x: 1, y: 0, z: 2 },
          max: { x: 1.5, y: 1.8, z: 2.5 },
        },
      ],
      heading: 0,
    };
    const walked = new THREE.Vector3(0.02, 0, -0.01);

    camera.position.set(4, 6, 9);

    const offset = camera.position.clone().sub(view.target);

    follow({ camera, goal, orbit: view, walked });

    assert.deepEqual(view.target.toArray(), [1.02, 0, 1.99]);
    assert.deepEqual(goal.boxes[0].min, { x: 1.02, y: 0, z: 1.99 });
    assert.deepEqual(goal.boxes[0].max, { x: 1.52, y: 1.8, z: 2.49 });
    assert.ok(
      camera.position.clone().sub(view.target).distanceTo(offset) < 1e-12
    );
    assert.deepEqual(walked.toArray(), [0, 0, 0]);
  });

  test('leaves the view as it is while the walker stands', () => {
    const camera = new THREE.PerspectiveCamera();
    const view = orbit();

    camera.position.set(4, 6, 9);
    follow({ camera, goal: null, orbit: view, walked: new THREE.Vector3() });

    assert.deepEqual(camera.position.toArray(), [4, 6, 9]);
    assert.deepEqual(view.target.toArray(), [1, 0, 2]);
  });
});
