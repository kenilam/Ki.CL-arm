import * as place from 'arm/hub/room';
import type { Room } from 'arm/hub/room';
import type { Box } from 'arm/protocol';

import type { useObstaclesContext } from './obstacles-context';
import { type Shape, type Size, sized } from './shapes';

// `reveal` opens the panel on the new obstacle, which a full-screen panel on a small screen leaves shut.
const useAdd = ({
  obstacles,
  place: put,
  room,
  select,
}: Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'> & {
  place: (box: Box) => void;
  room: () => Room;
  select: (id: string, options: { reveal: boolean }) => void;
}) => {
  return {
    add: ({
      at,
      reveal,
      shape,
      size,
    }: {
      at: { x: number; z: number };
      reveal: boolean;
      shape: Shape;
      size: Size;
    }) => {
      const box = sized({ obstacles, shape, size });
      const spot = place.nearest(room(), box, at);

      if (!spot) {
        return false;
      }

      put({
        ...box,
        min: { ...box.min, x: spot.x + box.min.x, z: spot.z + box.min.z },
        max: { ...box.max, x: spot.x + box.max.x, z: spot.z + box.max.z },
      });
      select(box.id, { reveal });

      return true;
    },
  };
};

export { useAdd };
