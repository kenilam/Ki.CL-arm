import type { Fiber } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

import { DRAG } from 'arm/client/home/stage/scene/constants';

import type { useHeld } from 'arm/client/home/stage/scene/obstacles/obstacle/context/use-held';

import { useCursor } from './use-cursor';
import { useDrag } from './use-drag';

// Dragged across the floor, and selected by a press that didn't drag it.
const useHandlers = (held: ReturnType<typeof useHeld>) => {
  const { select } = useHomeContext();
  const { box } = held;

  return {
    ...useDrag(held),
    ...useCursor(held),
    onClick: ((event: Fiber.ThreeEvent<MouseEvent>) => {
      if (!box) {
        return;
      }

      event.stopPropagation();

      // A press that dragged it isn't a click on it.
      if (event.delta <= DRAG) {
        select(box.id, { reveal: 'obstacles' });
      }
    }) satisfies Fiber.ThreeElements['mesh']['onClick'],
  };
};

export { useHandlers };
