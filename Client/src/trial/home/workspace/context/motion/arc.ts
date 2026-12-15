import type { Point } from 'arm/trial/home/workspace/context/kinematics';

import { around } from './around';
import { SAMPLE } from './constants';

const arc = (from: Point, to: Point, y: number, way: 1 | -1): Point[] => {
  const start = around(from);
  const radius = [Math.hypot(from.x, from.z), Math.hypot(to.x, to.z)];
  let sweep = around(to) - start;

  while (way > 0 ? sweep < 0 : sweep > 0) {
    sweep += way * Math.PI * 2;
  }
  while (Math.abs(sweep) > Math.PI * 2) {
    sweep -= way * Math.PI * 2;
  }

  const length =
    Math.abs(sweep) * Math.max(...radius) + Math.abs(radius[1] - radius[0]);
  const count = Math.max(1, Math.ceil(length / SAMPLE));

  return Array.from({ length: count + 1 }, (_, index) => {
    const share = index / count;
    const angle = start + sweep * share;
    const reach = radius[0] + (radius[1] - radius[0]) * share;

    return { x: reach * Math.sin(angle), y, z: reach * Math.cos(angle) };
  });
};

export { arc };
