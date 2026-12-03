import { useState } from 'react';

import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';

import { useFloorContext } from 'arm/client/home/context';

import { useRoom } from 'arm/client/home/stage/scene/obstacles/context';

type Dimension = 'width' | 'height' | 'depth';

const AXIS = { width: 'x', height: 'y', depth: 'z' } as const;

const MIN = 0.05;

// How wide, tall or deep the obstacle stands, in metres, within its limits: a width or depth grows round its centre, a height up from its underside. A step of the arrow keys applies at once; a typed number applies on Enter or on leaving the field, so the digits on the way to it never do. A size past a limit is taken as that limit; one it can't take where it stands (D69) isn't applied, and the field shows the obstacle's own again.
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
  const max = axis === 'y' ? place.CEILING - box.min.y : place.SPAN;
  const apply = (typed: string) => {
    // A number past a limit is taken as that limit.
    const next = Math.min(max, Math.max(MIN, Number(typed)));
    const low = axis === 'y' ? box.min.y : centre - next / 2;
    const sized = {
      ...box,
      min: { ...box.min, [axis]: low },
      max: { ...box.max, [axis]: low + next },
    };

    if (typed !== '' && Number.isFinite(next) && place.fits(room(), sized)) {
      put(sized);
    }
  };

  return {
    value: draft ?? String(Number(value.toFixed(2))),
    max,
    min: MIN,
    onBlur: () => {
      if (draft !== null) {
        apply(draft);
      }

      setDraft(null);
    },
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      const typed = event.target.value;
      const { inputType } = event.nativeEvent as InputEvent;

      setDraft(typed);

      // The arrow keys and the spin buttons step the value without an input type; typing has one.
      if (!inputType) {
        apply(typed);
      }
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter' && draft !== null) {
        apply(draft);
        setDraft(null);
      }
    },
  };
};

export { useDimension };
