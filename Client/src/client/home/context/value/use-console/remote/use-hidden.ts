import { useEffect, useRef, useSyncExternalStore } from 'react';

import type { consoles } from 'arm/hub';

import { GRACE, HIDDEN } from './constants';

const subscribe = (changed: () => void) => {
  document.addEventListener('visibilitychange', changed);

  return () => {
    document.removeEventListener('visibilitychange', changed);
  };
};

const visible = () => {
  return !document.hidden;
};

// A hidden tab moves its floor here after 5 minutes (D214). `away` is until when a close counts as the hidden move: while hidden, and for a grace after the tab is shown, on the socket that was open while it was hidden (D221).
const useHidden = (hub: consoles.Console) => {
  const shown = useSyncExternalStore(subscribe, visible);
  const away = useRef(0);

  useEffect(() => {
    return hub.side.subscribe(() => {
      if (hub.side.get().on !== 'starting') {
        return;
      }

      away.current = document.hidden ? Infinity : 0;
    });
  }, [hub]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const unsubscribe = subscribe(() => {
      clearTimeout(timer);

      if (!document.hidden) {
        away.current = performance.now() + GRACE;

        return;
      }

      away.current = Infinity;
      timer = setTimeout(() => {
        hub.local();
      }, HIDDEN);
    });

    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [hub]);

  return { shown, away };
};

export { useHidden };
