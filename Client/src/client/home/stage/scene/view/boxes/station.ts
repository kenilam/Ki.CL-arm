import * as hex from 'arm/grid/hex';
import { LINK } from 'arm/model/kinematics';
import type { Box } from 'arm/protocol';

import type { useHomeContext } from 'arm/client/home/context';

// The whole hex rather than its arm, which changes shape as it works, as tall as the arm stands at rest, its upper arm upright (D220); its pallets are framed with it, as part of its unit (D125).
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
    max: { x: x + hex.RADIUS, y: LINK.base + LINK.upper, z: z + hex.RADIUS },
  };
};

export { station };
