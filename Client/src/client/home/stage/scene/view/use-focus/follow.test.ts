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
  test("moves the camera, the point it orbits and an ease's goal by how far the walker walked, so the view keeps its turn and distance, then clears what it walked", () => {
    const camera = new THREE.PerspectiveCamera();
    const view = orbit();
    const goal = {
      at: new THREE.Vector3(1, 0, 2),
      heading: 0,
      radius: 1,
      zoom: 1,
    };
    const walked = new THREE.Vector3(0.02, 0, -0.01);

    camera.position.set(4, 6, 9);

    const offset = camera.position.clone().sub(view.target);

    follow({ camera, goal, orbit: view, walked });

    assert.deepEqual(view.target.toArray(), [1.02, 0, 1.99]);
    assert.deepEqual(goal.at.toArray(), [1.02, 0, 1.99]);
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
