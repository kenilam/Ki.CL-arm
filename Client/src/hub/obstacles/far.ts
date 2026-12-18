import type { Box } from 'arm/protocol';

import * as place from 'arm/hub/room';

/** How far `box` stands from `base` along the floor, 0 over it. */
const far = ({ base, box }: { base: { x: number; z: number }; box: Box }) => {
  const { min, max } = place.enclose(box);

  return Math.hypot(
    Math.max(min.x - base.x, 0, base.x - max.x),
    Math.max(min.z - base.z, 0, base.z - max.z)
  );
};

export { far };
