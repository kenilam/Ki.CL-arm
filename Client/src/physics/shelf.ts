import type { Point } from 'arm/protocol';

import { POOL } from './constants';

/** Where case body `body` waits while no case is on it, in the arm's frame, each body at its own spot. */
const shelf = (body: number): Point => {
  return { x: 0, y: POOL.height, z: POOL.out + body * POOL.spacing };
};

export { shelf };
