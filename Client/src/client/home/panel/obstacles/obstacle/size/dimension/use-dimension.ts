import { useEffect, useMemo, useRef, useState } from 'react';

import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';

import { useFloorContext, useRoom } from 'arm/client/home/context';

import { useFlash } from 'arm/client/home/panel/obstacles/context';

import { AXES, type Dimension, limits, type Reach } from './limits';
import { stepped } from './stepped';

const MIN = 0.05;

// One size of the obstacle, in metres, within its limits and the room round it. A press of an arrow key applies at once; a typed number applies on Enter or on leaving the field, so the digits on the way to it never do. A size past a limit is taken as that limit, and one it can't take where it stands (D69) isn't applied; either way the field flashes, and shows the obstacle's own size.
const useDimension = ({
  dimension,
  id,
}: Pick<Box, 'id'> & { dimension: Dimension }) => {
  const { obstacles, place: put } = useFloorContext();
  const room = useRoom();
  const blocked = useFlash();
  const [draft, setDraft] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  // What an arrow press last sent, until the hub's answer arrives, so presses in quick succession each add a step.
  const sentRef = useRef<number | null>(null);
  const box = obstacles.find((one) => {
    return one.id === id;
  });

  useEffect(() => {
    sentRef.current = null;
  }, [box]);

  // How far the sides can grow is worked out only while the field has focus, and again only when the floor or the obstacle changes: it takes many checks, and a drag changes the obstacle many times a second.
  const reach = useMemo(() => {
    return Object.fromEntries(
      focused && box
        ? AXES[dimension]
            .filter((axis) => {
              return axis !== 'y';
            })
            .map((axis) => {
              return [axis, place.reach(room(), box, axis)];
            })
        : []
    ) as Reach;
  }, [box, dimension, focused, room]);

  if (!box) {
    return null;
  }

  const { at, max, value } = limits(box, dimension, reach);
  const apply = (typed: string) => {
    const asked = Number(typed);

    if (typed === '' || !Number.isFinite(asked)) {
      return;
    }

    // A number past a limit is taken as that limit.
    const next = Math.min(max, Math.max(MIN, asked));
    const sized = at(next);
    const fits = place.fits(room(), sized);

    if (fits) {
      put(sized);
    }

    if (!fits || Math.abs(next - asked) > 1e-6) {
      blocked.flash();
    }
  };

  return {
    blocked,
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
      const asked = stepped(event.key, sentRef.current ?? value);

      if (asked !== null) {
        event.preventDefault();
        sentRef.current = Math.min(max, Math.max(MIN, asked));
        setDraft(null);
        apply(String(asked));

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
