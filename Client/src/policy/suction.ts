import type { Placement, Point, Quaternion } from 'arm/protocol';

import { NUMBERS } from './numbers';
import { pressing } from './pressing';

/**
 * The valve after the policy's `vacuum` number, and what it does this tick
 * (D274): it opens above the valve's bar and shuts below its negative, and
 * in between stays `open` as it was. Opening takes the goal's case when the
 * pad presses on it, and is otherwise a missed pick; shutting lets go of a
 * case the pad holds.
 */
const suction = ({
  vacuum,
  open,
  holding,
  pad,
  goal,
}: {
  vacuum: number;
  open: boolean;
  holding: boolean;
  pad: { at: Point; quaternion: Quaternion };
  goal: Placement | null;
}) => {
  const now = Math.abs(vacuum) > NUMBERS.valve ? vacuum > 0 : open;

  if (now === open) {
    return { open: now, event: null };
  }

  if (!now) {
    return { open: now, event: holding ? ('release' as const) : null };
  }

  return {
    open: now,
    event:
      goal !== null && pressing({ pad, goal })
        ? ('take' as const)
        : ('missed' as const),
  };
};

export { suction };
