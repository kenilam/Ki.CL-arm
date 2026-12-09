import type { useBoardContext } from 'arm/client/home/context/value/board-context';
import type { useLayoutContext } from 'arm/client/home/context/value/layout-context';
import type { useObstaclesContext } from 'arm/client/home/context/value/obstacles-context';
import type { usePanelContext } from 'arm/client/home/context/value/panel-context';
import type { useSelectionContext } from 'arm/client/home/context/value/selection-context';

import { select } from './select';

// One thing on the floor is selected at a time: an obstacle, a station's arm, a pallet or a belt. `release` lets go only of what's still selected, since a card closing can hear of it after another opened; a full-screen panel on a small screen stays shut.
const useSelect = ({
  obstacles,
  structure,
  targets,
  chosen,
  choose,
  from,
  land,
  landing,
  setFrom,
  setLogging,
  setTab,
  showPanel,
  logging,
}: Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'> &
  Pick<ReturnType<typeof useLayoutContext>, 'structure'> &
  Pick<ReturnType<typeof useBoardContext>, 'targets'> &
  ReturnType<typeof useSelectionContext> &
  Pick<
    ReturnType<typeof usePanelContext>,
    'logging' | 'setLogging' | 'setTab' | 'showPanel'
  >) => {
  const there = [
    ...obstacles,
    ...structure.lines,
    ...targets,
    ...structure.cells.map(({ arm }) => {
      return { id: arm };
    }),
  ].some(({ id }) => {
    return id === chosen;
  });

  return {
    selected: there ? chosen : null,
    selectedFrom: there ? from : null,
    landing,
    release: (ids: string[]) => {
      choose((now) => {
        return now && ids.includes(now) ? null : now;
      });
    },
    select: select({
      choose,
      land,
      logging,
      setFrom,
      setLogging,
      setTab,
      showPanel,
    }),
  };
};

export { useSelect };
