import type { Shape } from 'arm/protocol';
import { BODY } from 'arm/walker';

// The size each shape starts at, in metres: width, height and depth. A cone is round, so its width and depth are both its diameter.
const SHAPES = {
  block: [0.6, 0.6, 0.6],
  post: [0.15, 2, 0.15],
  cone: [0.4, 0.7, 0.4],
  wall: [2, 1.2, 0.15],
  walker: [BODY.radius * 2, BODY.height, BODY.radius * 2],
} as const satisfies Record<Shape, readonly [number, number, number]>;

// Width, height and depth, in metres.
type Size = [number, number, number];

const DROP_TYPE = 'application/x-kicl-arm-obstacle';

export { DROP_TYPE, SHAPES, type Size };
