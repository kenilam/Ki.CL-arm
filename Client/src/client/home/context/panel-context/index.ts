import { useRef, useState } from 'react';

const TABS = ['preset', 'manual', 'obstacles'] as const;

type Tab = (typeof TABS)[number];

// The setup panel's tab, and the panel itself, for what opens it from the floor.
const usePanelContext = () => {
  const [tab, setTab] = useState<Tab>('preset');
  const panelRef = useRef<HTMLElement>(null);

  return { panelRef, setTab, tab, tabs: TABS };
};

export { usePanelContext };
export type { Tab };
