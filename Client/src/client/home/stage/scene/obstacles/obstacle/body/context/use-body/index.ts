import type { Fiber } from 'arm/three';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

import { onAnchor } from './on-anchor';
import { usePlace } from './use-place';

const useBody = () => {
  const { box, handlers, material } = useObstacleContext();

  return {
    box,
    material,
    mesh: usePlace(),
    handlers: {
      ...handlers,
      // An anchor sits inside the body, so a press, hover or click on it is the anchor's, not the body's.
      onPointerDown: ((event: Fiber.ThreeEvent<PointerEvent>) => {
        return onAnchor(event) ? null : handlers.onPointerDown(event);
      }) satisfies Fiber.ThreeElements['mesh']['onPointerDown'],
      onPointerOver: ((event: Fiber.ThreeEvent<PointerEvent>) => {
        return onAnchor(event) ? null : handlers.onPointerOver(event);
      }) satisfies Fiber.ThreeElements['mesh']['onPointerOver'],
      onClick: ((event: Fiber.ThreeEvent<MouseEvent>) => {
        return onAnchor(event) ? null : handlers.onClick(event);
      }) satisfies Fiber.ThreeElements['mesh']['onClick'],
    },
  };
};

export { useBody };
