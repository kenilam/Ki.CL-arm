import { useRef } from 'react';

import { Fiber, type THREE } from 'arm/three';

import { useFloorContext } from 'arm/client/home/context';

// How fast the view eases toward its place, per second, and how often the panel's place is read, in seconds: reading it forces the page to lay out, which every frame would be too much.
const EASE = 6;
const READ = 0.1;

// While the setup panel is open over the floor, the view eases left by half the width it covers, so the floor sits in the middle of the room left beside it; it eases back once the panel closes.
const useShift = () => {
  const { isPanelOpen, panelRef } = useFloorContext();
  const shiftRef = useRef(0);
  const targetRef = useRef(0);
  const sinceRef = useRef(READ);

  Fiber.useFrame(({ camera, gl, size }, delta) => {
    sinceRef.current += delta;

    if (sinceRef.current >= READ) {
      const panel = panelRef.current;
      const frame = gl.domElement.getBoundingClientRect();

      sinceRef.current = 0;
      targetRef.current =
        panel && isPanelOpen()
          ? Math.max(
              0,
              frame.right -
                Math.max(frame.left, panel.getBoundingClientRect().left)
            ) / 2
          : 0;
    }

    if (shiftRef.current === targetRef.current) {
      return;
    }

    shiftRef.current +=
      (targetRef.current - shiftRef.current) * Math.min(1, delta * EASE);

    if (Math.abs(targetRef.current - shiftRef.current) < 0.5) {
      shiftRef.current = targetRef.current;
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
