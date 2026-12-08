import { THREE } from 'arm/three';

import { PIXELS } from './constants';

// Seen from the same three-quarter view as an obstacle's picture.
const VIEW = new THREE.Vector3(3, 2.4, 3).normalize();

const spread = (values: number[]) => {
  return Math.max(...values) - Math.min(...values);
};

const middle = (values: number[]) => {
  return (Math.max(...values) + Math.min(...values)) / 2;
};

// The corners of every visible mesh's own box, on the floor: a box round the whole subject would be square to the floor, so a belt seen at an angle would sit small in its corner. A sensor's reach is drawn only while it sees something, so it never widens the picture.
const corners = (object: THREE.Object3D) => {
  const found: THREE.Vector3[] = [];

  object.traverseVisible((one) => {
    if (!(one instanceof THREE.Mesh)) {
      return;
    }

    one.geometry.computeBoundingBox();

    const { max, min } = one.geometry.boundingBox!;

    [min, max].forEach(({ x }) => {
      [min, max].forEach(({ y }) => {
        [min, max].forEach(({ z }) => {
          found.push(new THREE.Vector3(x, y, z).applyMatrix4(one.matrixWorld));
        });
      });
    });
  });

  return found;
};

// A camera that fits `object` in the picture with a margin round it, centred on what it sees.
const fitted = (object: THREE.Object3D) => {
  const camera = new THREE.OrthographicCamera(
    -PIXELS / 2,
    PIXELS / 2,
    PIXELS / 2,
    -PIXELS / 2,
    0.1,
    1000
  );

  camera.position.copy(VIEW).multiplyScalar(100);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  const seen = corners(object).map((corner) => {
    return corner.applyMatrix4(camera.matrixWorldInverse);
  });
  const xs = seen.map(({ x }) => {
    return x;
  });
  const ys = seen.map(({ y }) => {
    return y;
  });

  camera.position.copy(
    new THREE.Vector3(middle(xs), middle(ys), 0).applyMatrix4(
      camera.matrixWorld
    )
  );
  camera.zoom = 0.85 * Math.min(PIXELS / spread(xs), PIXELS / spread(ys));
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();

  return camera;
};

export { fitted };
