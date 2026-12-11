import { useRef, useState } from 'react';

const TABS = ['preset', 'stations', 'obstacles'] as const;

type Tab = (typeof TABS)[number];

type Pane = 'log' | 'stats';

// It starts open by its `open` attribute and opens again as a popover from its button, so each of these reads and moves it either way.
const usePanelContext = () => {
  const [tab, setTab] = useState<Tab>('preset');
  // The log and the performance readout aren't tabs: each has its own button in the header, which shows it in the tab's place, and hiding it shows that tab again (D134, D186).
  const [pane, setPane] = useState<Pane | null>(null);
  const panelRef = useRef<HTMLDialogElement>(null);

  return {
    pane,
    panelRef,
    setPane,
    setTab,
    tab,
    isPanelOpen: () => {
      const panel = panelRef.current;

      return !!panel && (panel.open || panel.matches(':popover-open'));
    },
    showPanel: () => {
      const panel = panelRef.current;

      if (!panel || panel.open || panel.matches(':popover-open')) {
        return;
      }

      panel.showPopover();
    },
    hidePanel: () => {
      const panel = panelRef.current;

      if (panel?.open) {
        panel.close();

        return;
      }

      if (panel?.matches(':popover-open')) {
        panel.hidePopover();
      }
    },
  };
};

export { usePanelContext };
export { TABS };
export type { Pane, Tab };
