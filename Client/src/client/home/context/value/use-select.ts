import type { useBoardContext } from './board-context';
import type { useLayoutContext } from './layout-context';
import type { useObstaclesContext } from './obstacles-context';
import type { Tab, usePanelContext } from './panel-context';
import type { useSelectionContext } from './selection-context';

// One thing on the floor is selected at a time: an obstacle, a station's arm, a pallet or a belt. `reveal` opens the panel on the tab that lists it, and `focus` has its card take the focus once it's there. `from` is the station whose card a pallet was picked in, so that card stays open for a pallet it shares with a neighbour; anything else selected clears it. `release` lets go only of what's still selected, since a card closing can hear of it after another opened; a full-screen panel on a small screen stays shut.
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
  setTab,
  showPanel,
  logging,
}: Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'> &
  Pick<ReturnType<typeof useLayoutContext>, 'structure'> &
  Pick<ReturnType<typeof useBoardContext>, 'targets'> &
  ReturnType<typeof useSelectionContext> &
  Pick<
    ReturnType<typeof usePanelContext>,
    'logging' | 'setTab' | 'showPanel'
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
    select: (
      id: string | null,
      {
        focus = false,
        from: station = null,
        reveal = null,
      }: { focus?: boolean; from?: string | null; reveal?: Tab | null } = {}
    ) => {
      choose(id);
      setFrom(station);
      land(focus ? id : null);

      if (!id || !reveal) {
        return;
      }

      showPanel();

      // With the log showing, the panel stays on it (D134).
      if (logging) {
        return;
      }

      setTab(reveal);
    },
  };
};

export { useSelect };
