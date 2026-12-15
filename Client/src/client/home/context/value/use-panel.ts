import { useRef, useState } from 'react';

const TABS = ['preset', 'stations', 'obstacles'] as const;

type Tab = (typeof TABS)[number];

type Pane = 'log' | 'stats';

const usePanel = () => {
  const [tab, setTab] = useState<Tab>('preset');
  // The log and the performance readout aren't tabs: each has its own button in the header, which shows it in the tab's place, and hiding it shows that tab again (D134, D186).
  const [pane, setPane] = useState<Pane | null>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const isPanelOpen = () => {
    return !!panelRef.current?.matches(':popover-open');
  };

  return {
    isPanelOpen,
    pane,
    panelRef,
    setPane,
    setTab,
    tab,
    showPanel: () => {
      if (isPanelOpen()) {
        return;
      }

      panelRef.current?.showPopover();
    },
    hidePanel: () => {
      if (!isPanelOpen()) {
        return;
      }

      panelRef.current?.hidePopover();
    },
  };
};

export { usePanel };
export { TABS };
export type { Pane, Tab };
