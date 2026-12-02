import type { Waypoint } from 'arm/station/spec';

import { LINE } from './constants';

/**
 * How fast to move along a straight line, given how far the pad has come and
 * how far there is to go. Contact is at the end when arriving and at the
 * start when leaving; within `LINE.near` of it the speed eases down to
 * `LINE.slow`, so the pad meets a case gently and lifts it out gently.
 */
const speed = (
  ease: Waypoint['ease'],
  travelled: number,
  remaining: number
) => {
  if (ease === 'swing') {
    return LINE.swing;
  }

  const gap = ease === 'arrive' ? remaining : travelled;
  const share = Math.min(1, Math.max(0, gap / LINE.near));
  const smooth = share * share * (3 - 2 * share);

  return LINE.slow + (LINE.fast - LINE.slow) * smooth;
};

export { speed };
