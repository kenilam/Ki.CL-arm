import { LINE } from 'arm/controller/constants';

import type { Segment } from './types';

/**
 * How fast to move along a line, given how far the pad has come since it
 * last stood still and how far it goes before it next does (D133). At an end
 * in contact with a case it eases to and from `LINE.slow` over `LINE.near`,
 * so it meets one gently and lifts it out gently; at a free end it speeds up
 * and slows down at a steady `LINE.ramp`, so a case it carries is not
 * jolted. Swings run on into each other at speed, so only the ends of the
 * whole swing slow.
 */
const speed = ({
  after,
  before,
  ease,
  length,
  speed: cap,
  travelled,
}: Pick<
  Segment,
  'after' | 'before' | 'ease' | 'length' | 'speed' | 'travelled'
>) => {
  const top = Math.min(ease === 'swing' ? LINE.swing : LINE.fast, cap);
  const eased = (gap: number) => {
    const share = Math.min(1, Math.max(0, gap / LINE.near));

    return LINE.slow + (top - LINE.slow) * share * share * (3 - 2 * share);
  };
  const ramped = (gap: number) => {
    return Math.min(top, Math.sqrt(LINE.slow ** 2 + 2 * LINE.ramp * gap));
  };
  const start = ease === 'leave' ? eased : ramped;
  const end = ease === 'arrive' ? eased : ramped;

  return Math.min(
    start(Math.max(0, before + travelled)),
    end(Math.max(0, length - travelled + after))
  );
};

export { speed };
