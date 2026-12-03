import { useEffect, useRef } from 'react';

import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';

import { useFloorContext, useRoom } from 'arm/client/home/context';

import { type limits, MIN } from './limits';

// A size past a limit is taken as that limit, and one the obstacle can't take where it stands (D69) isn't applied; either way `flash` runs. What it last sent is kept until the hub's answer arrives, so the next step counts from it.
const useApply = ({ box, flash }: { box?: Box; flash: () => void }) => {
  const { place: put } = useFloorContext();
  const room = useRoom();
  const sentRef = useRef<number | null>(null);

  useEffect(() => {
    sentRef.current = null;
  }, [box]);

  const apply = (typed: string, { at, max }: ReturnType<typeof limits>) => {
    const asked = Number(typed);

    if (typed === '' || !Number.isFinite(asked)) {
      return;
    }

    const next = Math.min(max, Math.max(MIN, asked));
    const sized = at(next);
    const fits = place.fits(room(), sized);

    if (fits) {
      sentRef.current = next;
      put(sized);
    }

    if (!fits || Math.abs(next - asked) > 1e-6) {
      flash();
    }
  };

  return { apply, sentRef };
};

export { useApply };
