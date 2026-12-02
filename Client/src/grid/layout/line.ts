import { centre, type Hex, INRADIUS } from 'arm/grid/hex';

import { LATERAL } from './constants';
import type { Line } from './types';

/** A straight line past `cells`, adjacent and in a row, to the right of them. */
const line = (id: string, cells: Hex[]): Line => {
  const first = centre(cells[0]);
  const last = centre(cells[cells.length - 1]);
  const heading = Math.atan2(last.z - first.z, last.x - first.x);
  const length = Math.hypot(last.x - first.x, last.z - first.z);

  return {
    id,
    origin: {
      x: first.x + LATERAL * Math.cos(heading - Math.PI / 2),
      z: first.z + LATERAL * Math.sin(heading - Math.PI / 2),
    },
    heading,
    start: -INRADIUS,
    span: length,
    end: length + 0.6,
    height: 0.55,
    width: 0.7,
    speed: 0.35,
  };
};

export { line };
