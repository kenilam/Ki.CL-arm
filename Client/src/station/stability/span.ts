import type { Extent } from 'arm/station/spec';

/** The narrower of a block's two widths across the floor. */
const span = (boxes: Extent[]) => {
  return Math.min(
    Math.max(
      ...boxes.map(({ max }) => {
        return max.x;
      })
    ) -
      Math.min(
        ...boxes.map(({ min }) => {
          return min.x;
        })
      ),
    Math.max(
      ...boxes.map(({ max }) => {
        return max.z;
      })
    ) -
      Math.min(
        ...boxes.map(({ min }) => {
          return min.z;
        })
      )
  );
};

export { span };
