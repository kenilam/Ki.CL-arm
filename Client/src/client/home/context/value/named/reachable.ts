import { index } from 'arm/grid/hex';

import type { useBoard } from 'arm/client/home/context/value/use-board';
import type { useLayout } from 'arm/client/home/context/value/use-layout';

// Every pallet a station's arm works: those on its own cell's slots (D171).
const reachable = ({
  hex,
  targets,
}: Pick<ReturnType<typeof useBoard>, 'targets'> &
  Pick<ReturnType<typeof useLayout>['stations'][number], 'hex'>) => {
  return targets.filter(({ at }) => {
    return index(at.parent) === index(hex);
  });
};

export { reachable };
