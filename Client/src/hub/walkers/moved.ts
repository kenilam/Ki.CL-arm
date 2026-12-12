import type { Box } from 'arm/protocol';

import { middle } from './middle';

/** Whether `box` puts a walker somewhere other than `was` did. A walker set taller or shorter grows round where it was put, so its middle stays (D188). */
const moved = (was: Box, box: Box) => {
  const from = middle(was);
  const to = middle(box);

  return Math.hypot(to.x - from.x, to.z - from.z) > 1e-6;
};

export { moved };
