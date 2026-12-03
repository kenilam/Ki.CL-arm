import type { Box } from 'arm/protocol';
import { overlap, type Rect } from 'arm/model/rect';

const outline = ({ min, max, yaw }: Box): Rect => {
  return {
    x: (min.x + max.x) / 2,
    z: (min.z + max.z) / 2,
    half: [(max.x - min.x) / 2, (max.z - min.z) / 2],
    yaw: yaw ?? 0,
  };
};

/** Whether two boxes, either turned, share any room: their heights overlap and their outlines from above do. */
const collide = (a: Box, b: Box) => {
  return (
    a.min.y < b.max.y && a.max.y > b.min.y && overlap(outline(a), outline(b))
  );
};

export { collide };
