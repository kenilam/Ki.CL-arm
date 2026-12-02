import { RADIUS } from './constants';
import type { Hex } from './types';

/** The cell a point on the floor is in: the axial coordinates nearest it, rounded as cube coordinates. */
const at = ({ x, z }: { x: number; z: number }): Hex => {
  const q = (x * 2) / 3 / RADIUS;
  const r = (-x / 3 + (Math.sqrt(3) / 3) * z) / RADIUS;
  const s = -q - r;
  let rq = Math.round(q);
  let rr = Math.round(r);
  const rs = Math.round(s);
  const dq = Math.abs(rq - q);
  const dr = Math.abs(rr - r);
  const ds = Math.abs(rs - s);

  if (dq > dr && dq > ds) {
    rq = -rr - rs;
  } else if (dr > ds) {
    rr = -rq - rs;
  }

  return { q: rq, r: rr };
};

export { at };
