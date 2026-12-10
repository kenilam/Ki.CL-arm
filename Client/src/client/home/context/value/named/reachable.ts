import { index } from 'arm/grid/hex';

import type { useBoardContext } from 'arm/client/home/context/value/board-context';
import type { useLayoutContext } from 'arm/client/home/context/value/layout-context';

// Every pallet a station's arm works: those on its own cell's slots (D171).
const reachable = ({
  hex,
  targets,
}: Pick<ReturnType<typeof useBoardContext>, 'targets'> &
  Pick<ReturnType<typeof useLayoutContext>['stations'][number], 'hex'>) => {
  return targets.filter(({ at }) => {
    return index(at.parent) === index(hex);
  });
};

export { reachable };
