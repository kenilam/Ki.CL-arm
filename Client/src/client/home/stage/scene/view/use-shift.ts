import { useRef } from 'react';

import { Fiber, type THREE } from 'arm/three';

import type { useInsets } from './use-insets';

// How fast the view eases toward its place, per second.
const EASE = 6;

type Props = { insetsRef: ReturnType<typeof useInsets> };

// While the setup panel covers part of the floor, the view eases away from it by half the width it covers, so the floor sits in the middle of the room left beside it; it eases back once the panel closes.
const useShift = ({ insetsRef }: Props) => {
  const shiftRef = useRef(0);

  Fiber.useFrame(({ camera, size }, delta) => {
    const target = insetsRef.current.cover / 2;

    if (shiftRef.current === target) {
      return;
    }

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
