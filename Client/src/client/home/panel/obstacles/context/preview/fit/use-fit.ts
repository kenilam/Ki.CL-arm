import { useLayoutEffect } from 'react';

import { Fiber, THREE } from 'arm/three';

const spread = (values: number[]) => {
  return Math.max(...values) - Math.min(...values);
};

// Zooms the preview's camera so the whole box, seen from the camera's corner, fills the frame with a margin.
const useFit = (size: [number, number, number]) => {
  const get = Fiber.useThree((state) => {
    return state.get;
  });
  const frame = Fiber.useThree((state) => {
    return state.size;
  });

  useLayoutEffect(() => {
    const { camera, invalidate } = get();
    const [w, h, d] = size;
    const corners = [-1, 1].flatMap((x) => {
      return [-1, 1].flatMap((y) => {
        return [-1, 1].map((z) => {
          return new THREE.Vector3((x * w) / 2, (y * h) / 2, (z * d) / 2);
        });
      });
    });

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

    camera.zoom = 0.85 * Math.min(frame.width / across, frame.height / up);
    camera.updateProjectionMatrix();
    invalidate();
  }, [frame, get, size]);
};

export { useFit };
