import type { Fiber } from 'arm/three';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

import { onAnchor } from 'arm/client/home/stage/scene/obstacles/obstacle/body/use-body/on-anchor';

const useCursor = () => {
  const { dragRef } = useObstacleContext();

  return {
    onPointerOut: () => {
      document.body.style.cursor = dragRef.current?.held ? 'grabbing' : '';
    },
    onPointerOver: (event: Fiber.ThreeEvent<PointerEvent>) => {
      if (onAnchor(event)) {
        return;
      }

      event.stopPropagation();
      document.body.style.cursor = dragRef.current?.held ? 'grabbing' : 'grab';
    },
  };
};

export { useCursor };
