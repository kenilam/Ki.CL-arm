import type { Box } from 'arm/protocol';

import { type Shape, SHAPES } from './constants';

const shapeOf = ({ id }: Pick<Box, 'id'>): Shape => {
  return (
    (Object.keys(SHAPES) as Shape[]).find((one) => {
      return id.startsWith(one);
    }) ?? 'block'
  );
};

export { shapeOf };
