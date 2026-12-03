import { useState } from 'react';

import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';

import { useFloorContext } from 'arm/client/home/context';

import { useRoom } from 'arm/client/home/stage/scene/obstacles/context';

type Axis = 'x' | 'y' | 'z';

// One axis of where the obstacle stands, in metres: its centre across the floor, or for y its underside's height. What's typed stays in the field while it has focus, so the hub's answer never takes the field away from the keyboard; a value it can't take is refused (D69), and the hub's shows again on leaving.
const useAxis = ({ axis, id }: Pick<Box, 'id'> & { axis: Axis }) => {
  const { obstacles, place: put } = useFloorContext();
  const room = useRoom();
  const [draft, setDraft] = useState<string | null>(null);
  const box = obstacles.find((one) => {
    return one.id === id;
  });

  if (!box) {
    return null;
  }

  const size = box.max[axis] - box.min[axis];
  const value = axis === 'y' ? box.min.y : (box.min[axis] + box.max[axis]) / 2;

  return {
    value: draft ?? String(Number(value.toFixed(2))),
    max: axis === 'y' ? place.CEILING - size : place.FLOOR,
    min: axis === 'y' ? 0 : -place.FLOOR,
    onBlur: () => {
      setDraft(null);
    },
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      const typed = event.target.value;
      const next = Number(typed);
      const low = axis === 'y' ? next : next - size / 2;
      const moved = {
        ...box,
        min: { ...box.min, [axis]: low },
        max: { ...box.max, [axis]: low + size },
      };

      setDraft(typed);

      if (typed !== '' && Number.isFinite(next) && place.fits(room(), moved)) {
        put(moved);
      }
    },
  };
};

export { useAxis };
