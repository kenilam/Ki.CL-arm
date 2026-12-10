import * as place from 'arm/hub/room';
import type { Obstacle } from 'arm/protocol';

// `reveal` opens the panel on the new obstacle, which a full-screen panel on a small screen leaves shut.
const useAdd = ({
  place: put,
  room,
  select,
}: {
  place: (box: Obstacle) => void;
  room: () => place.Room;
  select: (id: string, options: { reveal: 'obstacles' | null }) => void;
}) => {
  return {
    add: ({
      at,
      box,
      reveal,
    }: {
      at: { x: number; z: number };
      box: Obstacle;
      reveal: boolean;
    }) => {
      const spot = place.nearest(room(), box, at);

      if (!spot) {
        return false;
      }

      put({
        ...box,
        min: { ...box.min, x: spot.x + box.min.x, z: spot.z + box.min.z },
        max: { ...box.max, x: spot.x + box.max.x, z: spot.z + box.max.z },
      });
      select(box.id, { reveal: reveal ? 'obstacles' : null });

      return true;
    },
  };
};

export { useAdd };
