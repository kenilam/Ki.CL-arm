import { useEffect, useMemo, useRef, useState } from 'react';

import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';

import { useFloorContext, useRoom } from 'arm/client/home/context';

type Dimension = 'width' | 'height' | 'depth';

const AXIS = { width: 'x', height: 'y', depth: 'z' } as const;

const MIN = 0.05;

// How far one press of an arrow key changes a size, in metres.
const STEP = 0.1;

const ARROWS: Record<string, number> = { ArrowUp: STEP, ArrowDown: -STEP };

// How wide, tall or deep the obstacle stands, in metres, within its limits and the room round it: the field's maximum is as far as it can grow before it meets something on both sides. A press of an arrow key applies at once; a typed number applies on Enter or on leaving the field, so the digits on the way to it never do. A size past a limit is taken as that limit; one it can't take where it stands (D69) isn't applied, and the field shows the obstacle's own again.
const useDimension = ({
  dimension,
  id,
}: Pick<Box, 'id'> & { dimension: Dimension }) => {
  const { obstacles, place: put } = useFloorContext();
  const room = useRoom();
  const [draft, setDraft] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  // What an arrow press last sent, until the hub's answer arrives, so presses in quick succession each add a step.
  const sentRef = useRef<number | null>(null);
  const shown = obstacles.find((one) => {
    return one.id === id;
  });

  useEffect(() => {
    sentRef.current = null;
  }, [shown]);
  const box = obstacles.find((one) => {
    return one.id === id;
  });
  const axis = AXIS[dimension];
  // How far the sides can grow is worked out only while the field has focus, and again only when the floor or the obstacle changes: it takes many checks, and a drag changes the obstacle many times a second.
  const reach = useMemo(() => {
    return focused && box ? place.reach(room(), box, axis) : null;
  }, [axis, box, focused, room]);

  if (!box) {
    return null;
  }

  const value = box.max[axis] - box.min[axis];
  // A height grows up from the underside; a width or depth from its centre, and from the other side where one side meets something.
  const { low, high } = reach ?? {
    low: box.min[axis],
    high: box.max[axis],
  };
  const floor = axis === 'y' ? box.min.y : low;
  const cap = axis === 'y' ? place.CEILING - box.min.y : place.SPAN;
  // To the hundredth below, so the field never offers a size a hair past the room.
  const max = Math.max(
    value,
    Math.floor(Math.min(cap, high - floor) * 100 + 1e-6) / 100
  );
  const apply = (typed: string) => {
    // A number past a limit is taken as that limit.
    const next = Math.min(max, Math.max(MIN, Number(typed)));
    const centre = (box.min[axis] + box.max[axis]) / 2;
    const start =
      axis === 'y'
        ? box.min.y
        : Math.min(Math.max(centre - next / 2, floor), high - next);
    const sized = {
      ...box,
      min: { ...box.min, [axis]: start },
      max: { ...box.max, [axis]: start + next },
    };

    if (typed !== '' && Number.isFinite(next) && place.fits(room(), sized)) {
      put(sized);
    }
  };

  return {
    value: draft ?? String(Number(value.toFixed(2))),
    max,
    min: MIN,
    onFocus: () => {
      setFocused(true);
    },
    onBlur: () => {
      setFocused(false);

      if (draft !== null) {
        apply(draft);
      }

      setDraft(null);
    },
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      setDraft(event.target.value);
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
      // The arrows step by STEP but stop exactly at a limit, which needn't sit on STEP's grid.
      if (Object.hasOwn(ARROWS, event.key)) {
        event.preventDefault();

        // Back on STEP's grid wherever there's room, so a size clamped to a limit steps on from a round number.
        const from = (sentRef.current ?? value) / STEP;
        const grid =
          (ARROWS[event.key] > 0
            ? Math.floor(from + 1e-6) + 1
            : Math.ceil(from - 1e-6) - 1) * STEP;
        const stepped = Math.min(max, Math.max(MIN, Number(grid.toFixed(2))));

        sentRef.current = stepped;

        setDraft(null);
        apply(String(stepped));

        return;
      }

      if (event.key === 'Enter' && draft !== null) {
        apply(draft);
        setDraft(null);
      }
    },
  };
};

export { useDimension };
