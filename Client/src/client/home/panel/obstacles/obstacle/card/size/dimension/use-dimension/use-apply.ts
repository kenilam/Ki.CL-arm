import { useEffect, useRef } from 'react';

import type { Obstacle } from 'arm/protocol';
import * as place from 'arm/hub/room';

import { useHomeContext } from 'arm/client/home/context';

import {
  type limits,
  MIN,
} from 'arm/client/home/panel/obstacles/obstacle/card/size/dimension/limits';

// A size past a limit is taken as that limit, and one the obstacle can't take where it stands (D69) isn't applied; either way `flash` runs. What it last sent is kept until the hub's answer arrives, so the next step counts from it.
const useApply = ({ box, flash }: { box?: Obstacle; flash: () => void }) => {
  const { place: put, room } = useHomeContext();
  const sentRef = useRef<number | null>(null);

  useEffect(() => {
    sentRef.current = null;
  }, [box]);

  const apply = ({
    typed,
    limit: { at, max },
  }: {
    typed: string;
    limit: ReturnType<typeof limits>;
  }) => {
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
