import { useEffect } from 'react';

import { Fiber, THREE } from 'arm/three';

import { fit } from 'arm/scene';

import { usePreviewContext } from 'arm/preview/context';
import { POINTS } from 'arm/preview/floor';

// How much farther back than the tightest fit the view stands.
const FARTHER = 1.2;

const PROJECTED = new THREE.Vector3();

/** Stands the view a little farther back than where the whole floor fits the room the page leaves, above what it keeps below at its foot and beside what it keeps at its inline end, at the floor's usual angle. The picture moves away from the room beside by half its width, and down until the floor's lowest point rests on the room below. The canvas draws only on demand, so a new room asks for a frame. */
const useAim = () => {
  const rooms = usePreviewContext();
  const below = rooms.below.rect?.height ?? 0;
  const beside = rooms.beside.rect?.width ?? 0;
  const invalidate = Fiber.useThree((state) => {
    return state.invalidate;
  });

  useEffect(() => {
    invalidate();
  }, [below, beside, invalidate]);

  Fiber.useFrame(({ camera, gl, size }) => {
    const view = camera as THREE.PerspectiveCamera;
    const cover =
      getComputedStyle(gl.domElement).direction === 'rtl' ? -beside : beside;
    const goal = fit.goalOf({
      insets: { below, border: 0, cover },
      points: POINTS,
      size,
      view,
    });

    view.position
      .setFromSphericalCoords(goal.radius * FARTHER, goal.phi, goal.theta)
      .add(goal.at);
    view.lookAt(goal.at);
    view.clearViewOffset();
    view.updateMatrixWorld();

    const lowest = Math.min(
      ...POINTS.map(({ x, y, z }) => {
        return PROJECTED.set(x, y, z).project(view).y;
      })
    );

    const rest = ((1 - lowest) / 2) * size.height - (size.height - below);

    view.setViewOffset(
      size.width,
      size.height,
      cover / 2,
      rest,
      size.width,
      size.height
    );
    view.updateProjectionMatrix();
  });
};

export { useAim };
