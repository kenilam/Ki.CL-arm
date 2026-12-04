import { useRef, useState } from 'react';

const TABS = ['preset', 'manual', 'obstacles'] as const;

type Tab = (typeof TABS)[number];

// The setup panel's tab, and the panel itself. It starts open by its `open` attribute and opens again as a popover from its button, so each of these reads and moves it either way.
const usePanelContext = () => {
  const [tab, setTab] = useState<Tab>('preset');
  const panelRef = useRef<HTMLDialogElement>(null);

  return {
    panelRef,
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
