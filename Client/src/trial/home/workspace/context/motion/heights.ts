import {
  ceiling,
  type Point,
} from 'arm/trial/home/workspace/context/kinematics';

import { CLEARANCE, HEADROOM, RISE } from './constants';

const heights = (from: Point, to: Point, highest: number, hanging: number) => {
  const top = Math.min(ceiling(from), ceiling(to)) - HEADROOM;
  const low = Math.max(highest + hanging + CLEARANCE, from.y, to.y);
  const found: number[] = [];

  for (let y = low; y < top; y += RISE) {
    found.push(y);
  }

  return [...found, top].filter((y) => {
    return y >= Math.max(from.y, to.y) - 1e-6;
  });
};

export { heights };
