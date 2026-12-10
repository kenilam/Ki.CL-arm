import type { Box } from 'arm/protocol';
import { onLine } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';

/** Each belt on the floor as one solid from the floor up to its top, turned along its line. */
const belts = (hub: Hub): Box[] => {
  return hub.floor.map((line) => {
    const { x, z } = onLine(line, (line.start + line.end) / 2);
    const length = (line.end - line.start) / 2;
    const width = line.width / 2;

    return {
      id: line.id,
      min: { x: x - length, y: 0, z: z - width },
      max: { x: x + length, y: line.height, z: z + width },
      yaw: -line.heading,
    };
  });
};

export { belts };
