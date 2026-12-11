import { useRef } from 'react';

import type { Fiber, THREE } from 'arm/three';

import { onFloor } from 'arm/client/home/stage/scene/on-floor';

import type { useHeld } from 'arm/client/home/stage/scene/obstacles/obstacle/context/use-held';

type Mesh = Fiber.ThreeElements['mesh'];

const useDrag = ({
  dragRef,
  grab,
  move,
  release,
}: ReturnType<typeof useHeld>) => {
  const offsetRef = useRef<THREE.Vector3 | null>(null);

  return {
    onPointerDown: ((event: Fiber.ThreeEvent<PointerEvent>) => {
      const point = onFloor(event);
      const at = grab();

      if (!point || !at) {
        return;
      }

      event.stopPropagation();
      (event.target as Element).setPointerCapture(event.pointerId);
      offsetRef.current = at.sub(point);
    }) satisfies Mesh['onPointerDown'],
    onPointerMove: ((event: Fiber.ThreeEvent<PointerEvent>) => {
      const point = onFloor(event);

      if (!point || !offsetRef.current || !dragRef.current?.held) {
        return;
      }

      move(point.add(offsetRef.current));
    }) satisfies Mesh['onPointerMove'],
    onPointerUp: ((event: Fiber.ThreeEvent<PointerEvent>) => {
      if (!offsetRef.current) {
        return;
      }

      (event.target as Element).releasePointerCapture(event.pointerId);
      offsetRef.current = null;
      release();
    }) satisfies Mesh['onPointerUp'],
  };
};

export { useDrag };
