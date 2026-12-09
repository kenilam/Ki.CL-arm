import { shapeOf } from 'arm/client/home/shapes';

const DIMENSIONS = {
  cone: ['radius', 'height'],
  other: ['width', 'height', 'depth'],
} as const;

// An obstacle's sizes, in the order its card shows them.
const dimensionsOf = ({ id }: { id: string }) => {
  return DIMENSIONS[shapeOf({ id }) === 'cone' ? 'cone' : 'other'];
};

export { dimensionsOf };
