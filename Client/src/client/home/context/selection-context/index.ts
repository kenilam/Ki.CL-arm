import { useState } from 'react';

import type { useObstaclesContext } from 'arm/client/home/context/obstacles-context';

// The obstacle the visitor selected, the page's alone and kept in memory (D70); it clears when that obstacle is gone.
const useSelectionContext = ({
  obstacles,
}: Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'>) => {
  const [chosen, select] = useState<string | null>(null);
  const selected = obstacles.some(({ id }) => {
    return id === chosen;
  })
    ? chosen
    : null;

  return { selected, select };
};

export { useSelectionContext };
