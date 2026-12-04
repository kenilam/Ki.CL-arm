import type { Fiber } from 'arm/three';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

type Mesh = Fiber.ThreeElements['mesh'];

const useCursor = () => {
  const { dragRef } = useObstacleContext();

  return {
    onPointerOut: (() => {
      document.body.style.cursor = dragRef.current?.held ? 'grabbing' : '';
    }) satisfies Mesh['onPointerOut'],
    onPointerOver: ((event: Fiber.ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      document.body.style.cursor = dragRef.current?.held ? 'grabbing' : 'grab';
    }) satisfies Mesh['onPointerOver'],
  };
};

export { useCursor };
