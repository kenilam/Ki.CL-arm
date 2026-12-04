import type { Box } from 'arm/protocol';

import type { Size } from './constants';

const sizeOf = ({ min, max }: Box): Size => {
  return [max.x - min.x, max.y - min.y, max.z - min.z];
};

export { sizeOf };
