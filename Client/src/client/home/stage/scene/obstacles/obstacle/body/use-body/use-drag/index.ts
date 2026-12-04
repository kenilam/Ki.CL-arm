import { useRef } from 'react';

import type { Fiber, THREE } from 'arm/three';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

import { onAnchor } from 'arm/client/home/stage/scene/obstacles/obstacle/body/use-body/on-anchor';
import { onFloor } from './on-floor';

type Mesh = Fiber.ThreeElements['mesh'];

// Pressed and dragged by its body, the obstacle slides across the floor under the pointer.
const useDrag = () => {
  const { dragRef, grab, move, release } = useObstacleContext();
  const offsetRef = useRef<THREE.Vector3 | null>(null);

  return {
    onPointerDown: ((event: Fiber.ThreeEvent<PointerEvent>) => {
      // An anchor under the pointer takes the press, even inside the body.
      if (onAnchor(event)) {
        return;
      }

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
