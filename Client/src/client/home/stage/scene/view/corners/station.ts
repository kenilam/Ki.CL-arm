import * as hex from 'arm/grid/hex';
import { LINK } from 'arm/model/kinematics';
import type { Point } from 'arm/protocol';

import type { useHomeContext } from 'arm/client/home/context';

import * as cell from 'arm/client/home/stage/scene/corners';

// The whole hex rather than its arm, which changes shape as it works, as tall as the arm stands at rest, its upper arm upright (D220); its pallets are framed with it, as part of its unit (D125).
const station = (
  { stations }: Pick<ReturnType<typeof useHomeContext>, 'stations'>,
  id: string
): Point[] | null => {
  const found = stations.find(({ arm }) => {
    return arm === id;
  });

  if (!found) {
    return null;
  }

  return [0, LINK.base + LINK.upper].flatMap((lift) => {
    return cell
      .corners({ at: hex.centre(found.hex), lift, radius: hex.RADIUS })
      .map(([x, y, z]) => {
        return { x, y, z };
      });
  });
};

export { station };
