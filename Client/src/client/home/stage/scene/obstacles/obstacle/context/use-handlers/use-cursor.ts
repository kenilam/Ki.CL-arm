import type { Fiber } from 'arm/three';

import type { useHeld } from 'arm/client/home/stage/scene/obstacles/obstacle/context/use-held';

type Mesh = Fiber.ThreeElements['mesh'];

const useCursor = ({
  dragRef,
}: Pick<ReturnType<typeof useHeld>, 'dragRef'>) => {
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
