import { useRef } from 'react';

import { Fiber, type THREE } from 'arm/three';

import { useFloorContext } from 'arm/client/home/context';

// How fast the view eases toward its place, per second.
const EASE = 6;

// While the setup panel is open over the floor, the view eases left by half the width it covers, so the floor sits in the middle of the room left beside it; it eases back once the panel closes.
const useShift = () => {
  const { isPanelOpen, panelRef } = useFloorContext();
  const shiftRef = useRef(0);

  Fiber.useFrame(({ camera, gl, size }, delta) => {
    const panel = panelRef.current;
    const frame = gl.domElement.getBoundingClientRect();
    const covered =
      panel && isPanelOpen()
        ? Math.max(
            0,
            frame.right -
              Math.max(frame.left, panel.getBoundingClientRect().left)
          )
        : 0;
    const target = covered / 2;

    shiftRef.current += (target - shiftRef.current) * Math.min(1, delta * EASE);

    if (Math.abs(target - shiftRef.current) < 0.5) {
      shiftRef.current = target;
    }

    const view = camera as THREE.PerspectiveCamera;

    view.setViewOffset(
      size.width,
      size.height,
      shiftRef.current,
      0,
      size.width,
      size.height
    );
    view.updateProjectionMatrix();
  });
};

export { useShift };
