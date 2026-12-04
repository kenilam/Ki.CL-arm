import { useHomeContext } from 'arm/client/home/context';
import type { Fiber } from 'arm/three';

import { DRAG } from 'arm/client/home/stage/scene/constants';
import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

import { onAnchor } from './on-anchor';
import { useCursor } from './use-cursor';
import { useDrag } from './use-drag';
import { useHighlight } from './use-highlight';
import { usePlace } from './use-place';

const useBody = () => {
  const { select, selected } = useHomeContext();
  const { box } = useObstacleContext();
  const drag = useDrag();
  const cursor = useCursor();

  return {
    box,
    chosen: !!box && selected === box.id,
    material: useHighlight({ id: box?.id ?? '' }),
    mesh: usePlace(),
    handlers: {
      ...drag,
      ...cursor,
      // An anchor sits inside the body, so a press or hover on it is the anchor's, not the body's.
      onPointerDown: ((event: Fiber.ThreeEvent<PointerEvent>) => {
        return onAnchor(event) ? null : drag.onPointerDown(event);
      }) satisfies Fiber.ThreeElements['mesh']['onPointerDown'],
      onPointerOver: ((event: Fiber.ThreeEvent<PointerEvent>) => {
        return onAnchor(event) ? null : cursor.onPointerOver(event);
      }) satisfies Fiber.ThreeElements['mesh']['onPointerOver'],
      onClick: ((event: Fiber.ThreeEvent<MouseEvent>) => {
        if (!box || onAnchor(event)) {
          return;
        }

        event.stopPropagation();

        // A press that dragged it isn't a click on it.
        if (event.delta <= DRAG) {
          select(box.id);
        }
      }) satisfies Fiber.ThreeElements['mesh']['onClick'],
    },
  };
};

export { useBody };
