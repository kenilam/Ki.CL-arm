import { useDeferredValue, useMemo } from 'react';

import * as place from 'arm/hub/room';

import { SHAPES, sized } from 'arm/client/home/shapes';
import type { Shape } from 'arm/protocol';
import { useHomeContext } from 'arm/client/home/context';

// Which shapes have room somewhere on the floor at their preset size (D70). Worked out once for all of them, from a deferred copy of the floor: while an obstacle is dragged the floor changes many times a second, and this can wait until it settles.
const useFits = () => {
  const room = useDeferredValue(useHomeContext().room);

  return useMemo(() => {
    const floor = room();

    return Object.fromEntries(
      (Object.keys(SHAPES) as Shape[]).map((shape) => {
        const box = sized({
          obstacles: floor.obstacles,
          shape,
          size: [...SHAPES[shape]],
        });

        return [shape, place.nearest(floor, box, { x: 0, z: 0 }) !== null];
      })
    ) as Record<Shape, boolean>;
  }, [room]);
};

export { useFits };
