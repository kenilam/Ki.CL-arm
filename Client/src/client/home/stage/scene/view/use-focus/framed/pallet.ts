import { childCentre } from 'arm/grid';
import { PALLET } from 'arm/grid/layout';
import type { Box } from 'arm/protocol';

import type { useHomeContext } from 'arm/client/home/context';

import * as corners from 'arm/client/home/stage/scene/view/corners';

type Targets = Pick<ReturnType<typeof useHomeContext>, 'targets'>;

// A pallet's slot, up to the top of the cases still on it, whichever way it faces.
const stack = ({ at, cases, id }: Targets['targets'][number]): Box => {
  const { x, z } = childCentre(at);
  const half = Math.max(PALLET.size[0], PALLET.size[2]) / 2;
  const top = Math.max(
    PALLET.size[1],
    ...cases.map(({ at: { y }, size: [, height] }) => {
      return y + height / 2;
    })
  );

  return {
    id,
    min: { x: x - half, y: 0, z: z - half },
    max: { x: x + half, y: top, z: z + half },
  };
};

const pallet = ({ targets }: Targets, id: string) => {
  const found = targets.find((one) => {
    return one.id === id;
  });

  return found ? corners.box(stack(found)) : null;
};

export { pallet };
