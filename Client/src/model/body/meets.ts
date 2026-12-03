import type { Box } from 'arm/protocol';
import { overlap, type Rect } from 'arm/model/rect';

/** An upright box, by its outline from above and its height range. */
const meets = (
  outline: Rect,
  low: number,
  high: number,
  solid: Box,
  margin: number
) => {
  return (
    high > solid.min.y - margin &&
    low < solid.max.y + margin &&
    overlap(
      outline,
      {
        x: (solid.min.x + solid.max.x) / 2,
        z: (solid.min.z + solid.max.z) / 2,
        half: [
          (solid.max.x - solid.min.x) / 2,
          (solid.max.z - solid.min.z) / 2,
        ],
        yaw: 0,
      },
      -margin
    )
  );
};

export { meets };
