import { useState } from 'react';

import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';

import { useFloorContext } from 'arm/client/home/context';

import { useRoom } from 'arm/client/home/stage/scene/obstacles/context';

type Dimension = 'width' | 'height' | 'depth';

const AXIS = { width: 'x', height: 'y', depth: 'z' } as const;

// How wide, tall or deep the obstacle stands, in metres: a width or depth grows round its centre, a height up from its underside. What's typed stays in the field while it has focus, so the hub's answer never takes the field away from the keyboard; a size it can't take where it stands is refused (D69), and the hub's shows again on leaving.
const useDimension = ({
  dimension,
  id,
}: Pick<Box, 'id'> & { dimension: Dimension }) => {
  const { obstacles, place: put } = useFloorContext();
  const room = useRoom();
  const [draft, setDraft] = useState<string | null>(null);
  const box = obstacles.find((one) => {
    return one.id === id;
  });

  if (!box) {
    return null;
  }

  const axis = AXIS[dimension];
  const value = box.max[axis] - box.min[axis];
  const centre = (box.min[axis] + box.max[axis]) / 2;

  return {
    value: draft ?? String(Number(value.toFixed(2))),
    max: axis === 'y' ? place.CEILING - box.min.y : place.FLOOR,
    min: 0.05,
    onBlur: () => {
      setDraft(null);
    },
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      const typed = event.target.value;
      const next = Number(typed);
      const low = axis === 'y' ? box.min.y : centre - next / 2;
      const sized = {
        ...box,
        min: { ...box.min, [axis]: low },
        max: { ...box.max, [axis]: low + next },
      };

      setDraft(typed);

      if (next >= 0.05 && Number.isFinite(next) && place.fits(room(), sized)) {
        put(sized);
      }
    },
  };
};

export { useDimension };
