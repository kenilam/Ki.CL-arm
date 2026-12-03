import { THREE } from 'arm/three';

import type { Size } from 'arm/client/home/context';

// The picture's width and height in pixels, enough for a preview at twice the screen's density.
const PIXELS = 256;

const spread = (values: number[]) => {
  return Math.max(...values) - Math.min(...values);
};

// The camera at the preview's corner, zoomed so the whole box fills the frame with a margin.
const fitted = ([w, h, d]: Size) => {
  const camera = new THREE.OrthographicCamera(
    -PIXELS / 2,
    PIXELS / 2,
    PIXELS / 2,
    -PIXELS / 2,
    0.1,
    1000
  );
  const corners = [-1, 1].flatMap((x) => {
    return [-1, 1].flatMap((y) => {
      return [-1, 1].map((z) => {
        return new THREE.Vector3((x * w) / 2, (y * h) / 2, (z * d) / 2);
      });
    });
  });

  camera.position.set(3, 2.4, 3);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  const seen = corners.map((corner) => {
    return corner.applyMatrix4(camera.matrixWorldInverse);
  });

  const across = spread(
    seen.map(({ x }) => {
      return x;
    })
  );
  const up = spread(
    seen.map(({ y }) => {
      return y;
    })
  );

  camera.zoom = 0.85 * Math.min(PIXELS / across, PIXELS / up);
  camera.updateProjectionMatrix();

  return camera;
};

export { fitted, PIXELS };
