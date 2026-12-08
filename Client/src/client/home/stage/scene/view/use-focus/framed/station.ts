import * as hex from 'arm/grid/hex';
import type { Box } from 'arm/protocol';

import type { useHomeContext } from 'arm/client/home/context';

// The whole hex rather than its arm, which changes shape as it works; its pallets are framed with it, as part of its unit (D125).
const station = (
  { stations }: Pick<ReturnType<typeof useHomeContext>, 'stations'>,
  id: string
): Box | null => {
  const found = stations.find(({ arm }) => {
    return arm === id;
  });

  if (!found) {
    return null;
  }

  const { x, z } = hex.centre(found.hex);

  return {
    id,
    min: { x: x - hex.RADIUS, y: 0, z: z - hex.RADIUS },
    max: { x: x + hex.RADIUS, y: 0, z: z + hex.RADIUS },
  };
};

export { station };
