import { useRef, useState } from 'react';

const TABS = ['preset', 'stations', 'obstacles'] as const;

type Tab = (typeof TABS)[number];

// It starts open by its `open` attribute and opens again as a popover from its button, so each of these reads and moves it either way.
const usePanelContext = () => {
  const [tab, setTab] = useState<Tab>('preset');
  // The log isn't one of the tabs: its own button shows it in the tab's place, and hiding it shows that tab again (D134).
  const [logging, setLogging] = useState(false);
  const panelRef = useRef<HTMLDialogElement>(null);

  return {
    logging,
    panelRef,
    setLogging,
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
export type { Tab };
