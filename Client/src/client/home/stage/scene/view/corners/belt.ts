import * as layout from 'arm/grid/layout';
import type { Point } from 'arm/protocol';

import type { useHomeContext } from 'arm/client/home/context';

import { box } from './box';

// The belt's length across its cells, as wide and as high as it's drawn, turned to run the way it does.
const belt = (
  { lines }: Pick<ReturnType<typeof useHomeContext>, 'lines'>,
  id: string
): Point[] | null => {
  const found = lines.find((one) => {
    return one.id === id;
  });

  if (!found) {
    return null;
  }

  const middle = layout.onLine(found, (found.start + found.end) / 2);
  const along = (found.end - found.start) / 2;
  const across = found.width / 2;

  return box({
    id,
    min: { x: middle.x - along, y: 0, z: middle.z - across },
    max: { x: middle.x + along, y: found.height, z: middle.z + across },
    yaw: -found.heading,
  });
};

export { belt };
