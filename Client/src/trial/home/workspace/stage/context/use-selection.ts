import { useMemo, useState } from 'react';

import type { useWorkspaceContext } from 'arm/trial/home/workspace/context';

const useSelection = ({
  applied,
}: Pick<ReturnType<typeof useWorkspaceContext>, 'applied'>) => {
  // One obstacle starts selected, so its arrows show that obstacles can be picked and moved.
  const [selected, select] = useState<string | null>(() => {
    return applied.obstacles[0]?.id ?? null;
  });

  return useMemo(() => {
    return { select, selected };
  }, [selected]);
};

export { useSelection };
