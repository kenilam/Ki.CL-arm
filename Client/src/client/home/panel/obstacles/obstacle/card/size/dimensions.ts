import type { Obstacle } from 'arm/protocol';

const SOLID = ['width', 'height', 'depth'] as const;

// An obstacle's sizes, in the order its card shows them. A walker has only its height, which sizes it all round (D188).
const DIMENSIONS = {
  block: SOLID,
  post: SOLID,
  cone: ['radius', 'height'],
  wall: SOLID,
  walker: ['height'],
} as const;

const dimensionsOf = ({ shape }: Pick<Obstacle, 'shape'>) => {
  return DIMENSIONS[shape];
};

export { dimensionsOf };
