import { useHomeContext } from 'arm/client/home/context';
import type { Fiber } from 'arm/three';

import { DRAG } from 'arm/client/home/stage/scene/constants';
import { onAnchor } from './on-anchor';
import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

import { useCursor } from './use-cursor';
import { useDrag } from './use-drag';
import { useGlow } from './use-glow';
import { usePlace } from './use-place';

const useBody = () => {
  const { select, selected } = useHomeContext();
  const { box } = useObstacleContext();

  return {
    box,
    chosen: !!box && selected === box.id,
    material: useGlow(box?.id ?? ''),
    mesh: usePlace(),
    handlers: {
      ...useDrag(),
      ...useCursor(),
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
