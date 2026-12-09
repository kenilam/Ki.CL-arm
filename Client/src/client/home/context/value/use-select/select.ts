import type { Kind } from 'arm/client/home/kinds';

import type {
  Tab,
  usePanelContext,
} from 'arm/client/home/context/value/panel-context';
import type { useSelectionContext } from 'arm/client/home/context/value/selection-context';

// `reveal` opens the panel on the tab that lists it, and `focus` has its card take the focus once it's there. `from` is the station whose card a pallet was picked in, so that card stays open for a pallet it shares with a neighbour; anything else selected clears it.
const select = ({
  choose,
  land,
  logging,
  setFrom,
  setLogging,
  setTab,
  showPanel,
}: Pick<ReturnType<typeof useSelectionContext>, 'choose' | 'land' | 'setFrom'> &
  Pick<
    ReturnType<typeof usePanelContext>,
    'logging' | 'setLogging' | 'setTab' | 'showPanel'
  >) => {
  return (
    id: string | null,
    {
      focus = false,
      from: station = null,
      kind,
      reveal = null,
    }: {
      focus?: boolean;
      from?: string | null;
      kind?: Kind;
      reveal?: Tab | null;
    } = {}
  ) => {
    choose(id);
    setFrom(station);
    land(focus ? id : null);

    if (!id || !reveal) {
      return;
    }

    showPanel();

    // With the log showing, a click on an arm keeps it (D134), and a click on anything else opens its card (D151).
    if (logging && kind === 'arm') {
      return;
    }

    setLogging(false);
    setTab(reveal);
  };
};

export { select };
