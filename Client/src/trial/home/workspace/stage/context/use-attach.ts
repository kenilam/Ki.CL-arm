import { useEffect } from 'react';

import type { useWorkspaceContext } from 'arm/trial/home/workspace/context';
import type { useArm } from './use-arm';
import type { useObstacles } from './use-obstacles';

/** The panel reaches this run's cell through the setup, which outlives it. */
const useAttach = ({
  ask,
  attach,
  obstacles,
  working,
}: Pick<ReturnType<typeof useWorkspaceContext>, 'attach'> &
  Pick<ReturnType<typeof useArm>, 'working'> &
  Pick<ReturnType<typeof useObstacles>, 'ask' | 'obstacles'>) => {
  useEffect(() => {
    attach({
      ask,
      busy: () => {
        return working.current?.() ?? false;
      },
      obstacles,
    });

    return () => {
      return attach(null);
    };
  }, [ask, attach, obstacles, working]);
};

export { useAttach };
