import { index } from 'arm/grid/hex';
import { reach } from 'arm/hub/targets';

import type { useBoardContext } from 'arm/client/home/context/value/board-context';
import type { useLayoutContext } from 'arm/client/home/context/value/layout-context';

// Every pallet a station's arm reaches, so one shared with a neighbour is in both cards (D106).
const reachable = ({
  hex,
  targets,
}: Pick<ReturnType<typeof useBoardContext>, 'targets'> &
  Pick<ReturnType<typeof useLayoutContext>['stations'][number], 'hex'>) => {
  return targets.filter(({ at }) => {
    return reach(at).some((one) => {
      return index(one) === index(hex);
    });
  });
};

export { reachable };
