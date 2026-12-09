import type { Fiber } from 'arm/three';

import type { Kind } from 'arm/client/home/kinds';

import { DRAG } from 'arm/client/home/stage/scene/constants';
import { useSceneContext } from 'arm/client/home/stage/scene/context';

import { useCursor } from './use-cursor';
import { useDrag } from './use-drag';
import { useDrawn } from './use-drawn';

// An arm, a pallet or a belt on the floor follows the pointer that presses it, with the view held still, and goes where it's let go (D121); a press that doesn't drag selects it.
const useMove = (pressed: {
  from: { x: number; z: number };
  id: string;
  kind: Kind;
}) => {
  const { select } = useSceneContext();

  useDrawn(pressed);

  return {
    ...useCursor(),
    ...useDrag(pressed),
    onClick: ((event: Fiber.ThreeEvent<MouseEvent>) => {
      event.stopPropagation();

      // A press that dragged it isn't a click on it.
      if (event.delta <= DRAG) {
        select(pressed.id, {
          focus: true,
          kind: pressed.kind,
          reveal: 'stations',
        });
      }
    }) satisfies Fiber.ThreeElements['group']['onClick'],
  };
};

export { useMove };
