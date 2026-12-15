import type { Point } from 'arm/trial/home/workspace/context/kinematics';

import { around } from './around';

const shortWay = (from: Point, to: Point): 1 | -1 => {
  let sweep = around(to) - around(from);

  while (sweep > Math.PI) {
    sweep -= Math.PI * 2;
  }
  while (sweep < -Math.PI) {
    sweep += Math.PI * 2;
  }

  return sweep >= 0 ? 1 : -1;
};

export { shortWay };
