import { useState } from 'react';

import type { useObstaclesContext } from 'arm/client/home/context/obstacles-context';
import type { usePanelContext } from 'arm/client/home/context/panel-context';

// The obstacle the visitor selected, the page's alone and kept in memory (D70); it clears when that obstacle is gone. Selecting one opens the panel on its tab.
const useSelectionContext = ({
  obstacles,
  panelRef,
  setTab,
}: Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'> &
  Pick<ReturnType<typeof usePanelContext>, 'panelRef' | 'setTab'>) => {
  const [chosen, setChosen] = useState<string | null>(null);
  const selected = obstacles.some(({ id }) => {
    return id === chosen;
  })
    ? chosen
    : null;

  return {
    selected,
    select: (id: string | null) => {
      setChosen(id);

      if (!id) {
        return;
      }

      setTab('obstacles');

      if (!panelRef.current?.matches(':popover-open')) {
        panelRef.current?.showPopover();
      }
    },
  };
};

export { useSelectionContext };
