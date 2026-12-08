import type { Fiber } from 'arm/three';

import { useSceneContext } from 'arm/client/home/stage/scene/context';

type Group = Fiber.ThreeElements['group'];

// What can be dragged shows a hand that grips while it's held.
const useCursor = () => {
  const { moving } = useSceneContext();
  const held = () => {
    return moving.current?.state === 'held';
  };

  return {
    onPointerOut: (() => {
      document.body.style.cursor = held() ? 'grabbing' : '';
    }) satisfies Group['onPointerOut'],
    onPointerOver: ((event: Fiber.ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      document.body.style.cursor = held() ? 'grabbing' : 'grab';
    }) satisfies Group['onPointerOver'],
  };
};

export { useCursor };
