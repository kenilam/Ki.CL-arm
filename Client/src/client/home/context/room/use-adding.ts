import * as place from 'arm/hub/room';

import { useFloorContext } from 'arm/client/home/context';

import { type Shape, type Size, sized } from 'arm/client/home/context/shapes';

import { useRoom } from './use-room';

// Adds an obstacle of `shape` at `size` at the free place closest to `at` and selects it, which centres the view on it; says whether there was room. `reveal` opens the panel on it, which a full-screen panel on a small screen leaves shut.
const useAdding = () => {
  const { obstacles, place: put, select } = useFloorContext();
  const room = useRoom();

  return ({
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
  };
};

export { useAdding };
