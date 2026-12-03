import { useState } from 'react';

import type { useObstaclesContext } from 'arm/client/home/context/obstacles-context';
import type { usePanelContext } from 'arm/client/home/context/panel-context';

// The obstacle the visitor selected, the page's alone and kept in memory (D70); it clears when that obstacle is gone. Selecting one opens the panel on its tab.
const useSelectionContext = ({
  obstacles,
  setTab,
  showPanel,
}: Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'> &
  Pick<ReturnType<typeof usePanelContext>, 'showPanel' | 'setTab'>) => {
  const [chosen, setChosen] = useState<string | null>(null);
  const selected = obstacles.some(({ id }) => {
    return id === chosen;
  })
    ? chosen
    : null;

  return {
    selected,
    // Selecting opens the panel on its tab unless `reveal` is false.
    select: (
      id: string | null,
      { reveal = true }: { reveal?: boolean } = {}
    ) => {
      setChosen(id);

      if (!id || !reveal) {
        return;
      }

      setTab('obstacles');

      showPanel();
    },
  };
};

export { useSelectionContext };
