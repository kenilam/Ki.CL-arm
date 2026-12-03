import type { Ease } from 'arm/protocol';
import { LINE } from 'arm/controller/constants';

/**
 * How fast to move along a line, given how far the pad has come and how far
 * there is to go. Contact is at the end when arriving and at the start when
 * leaving; within `LINE.near` of it the speed eases down to `LINE.slow`, so
 * the pad meets a case gently and lifts it out gently.
 */
const speed = (ease: Ease, travelled: number, remaining: number) => {
  if (ease === 'swing') {
    return LINE.swing;
  }

  const near = ease === 'arrive' ? remaining : travelled;
  const share = Math.min(1, Math.max(0, near / LINE.near));
  const smooth = share * share * (3 - 2 * share);

  return LINE.slow + (LINE.fast - LINE.slow) * smooth;
};

export { speed };
