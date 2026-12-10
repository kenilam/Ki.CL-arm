import type { Obstacle } from 'arm/protocol';

const DIMENSIONS = {
  cone: ['radius', 'height'],
  other: ['width', 'height', 'depth'],
} as const;

// An obstacle's sizes, in the order its card shows them.
const dimensionsOf = ({ shape }: Pick<Obstacle, 'shape'>) => {
  return DIMENSIONS[shape === 'cone' ? 'cone' : 'other'];
};

export { dimensionsOf };
