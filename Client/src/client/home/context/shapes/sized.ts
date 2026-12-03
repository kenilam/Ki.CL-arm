import type { Box } from 'arm/protocol';

import type { Shape } from './constants';

type Size = [number, number, number];

/** A new obstacle of `shape` at `size`, standing on the floor round the origin, its id the shape's next free number. */
const sized = ({
  obstacles,
  shape,
  size: [w, h, d],
}: {
  obstacles: Pick<Box, 'id'>[];
  shape: Shape;
  size: Size;
}): Box => {
  let count = 1;

  while (
    obstacles.some(({ id }) => {
      return id === `${shape}-${count}`;
    })
  ) {
    count += 1;
  }

  return {
    id: `${shape}-${count}`,
    min: { x: -w / 2, y: 0, z: -d / 2 },
    max: { x: w / 2, y: h, z: d / 2 },
  };
};

export { sized };
export type { Size };
