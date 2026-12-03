import type { Box } from 'arm/protocol';

/** `box` moved across the floor so its centre stands at `at`. */
const centred = (box: Box, at: { x: number; z: number }): Box => {
  const half = {
    x: (box.max.x - box.min.x) / 2,
    z: (box.max.z - box.min.z) / 2,
  };

  return {
    ...box,
    min: { ...box.min, x: at.x - half.x, z: at.z - half.z },
    max: { ...box.max, x: at.x + half.x, z: at.z + half.z },
  };
};

export { centred };
