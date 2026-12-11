import type { Box } from 'arm/protocol';
import { BODY, CELL } from 'arm/walker/constants';
import type { Point } from 'arm/walker/types';

/** How far from a square's centre a walker anywhere in it can reach: its own size and half a square, so a square left free is free all over. */
const HALF = BODY.radius + CELL / 2;

const footprint = ({ at }: { at: Point }): Box => {
  return {
    id: '',
    min: { x: at.x - HALF, y: 0, z: at.z - HALF },
    max: { x: at.x + HALF, y: BODY.height, z: at.z + HALF },
  };
};

export { footprint, HALF };
