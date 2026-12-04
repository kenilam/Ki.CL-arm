import type { Box, Point } from 'arm/protocol';

/** `box` moved whole so its centre stands at `at`. */
const centred = ({ box, at }: { box: Box; at: Point }): Box => {
  const half = {
    x: (box.max.x - box.min.x) / 2,
    y: (box.max.y - box.min.y) / 2,
    z: (box.max.z - box.min.z) / 2,
  };

  return {
    ...box,
    min: { x: at.x - half.x, y: at.y - half.y, z: at.z - half.z },
    max: { x: at.x + half.x, y: at.y + half.y, z: at.z + half.z },
  };
};

export { centred };
