import type { useBoard } from 'arm/client/home/context/value/use-board';
import type { useLayout } from 'arm/client/home/context/value/use-layout';
import type { useObstacles } from 'arm/client/home/context/value/use-obstacles';
import type { usePanel } from 'arm/client/home/context/value/use-panel';
import type { useSelection } from 'arm/client/home/context/value/use-selection';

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
  setPane,
  setTab,
  showPanel,
  pane,
}: Pick<ReturnType<typeof useObstacles>, 'obstacles'> &
  Pick<ReturnType<typeof useLayout>, 'structure'> &
  Pick<ReturnType<typeof useBoard>, 'targets'> &
  ReturnType<typeof useSelection> &
  Pick<
    ReturnType<typeof usePanel>,
    'pane' | 'setPane' | 'setTab' | 'showPanel'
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
      pane,
      setFrom,
      setPane,
      setTab,
      showPanel,
    }),
  };
};

export { useSelect };
