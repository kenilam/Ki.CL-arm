import type { useObstaclesContext } from './obstacles-context';
import type { usePanelContext } from './panel-context';
import type { useSelectionContext } from './selection-context';

// A selection clears once its obstacle is gone, and opens the panel on it unless `reveal` is false.
const useSelect = ({
  obstacles,
  chosen,
  choose,
  setTab,
  showPanel,
}: Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'> &
  ReturnType<typeof useSelectionContext> &
  Pick<ReturnType<typeof usePanelContext>, 'setTab' | 'showPanel'>) => {
  return {
    selected: obstacles.some(({ id }) => {
      return id === chosen;
    })
      ? chosen
      : null,
    select: (
      id: string | null,
      { reveal = true }: { reveal?: boolean } = {}
    ) => {
      choose(id);

      if (!id || !reveal) {
        return;
      }

      setTab('obstacles');
      showPanel();
    },
  };
};

export { useSelect };
