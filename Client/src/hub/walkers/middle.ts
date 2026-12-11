import type { Box } from 'arm/protocol';

const middle = ({ min, max }: Box) => {
  return { x: (min.x + max.x) / 2, z: (min.z + max.z) / 2 };
};

export { middle };
