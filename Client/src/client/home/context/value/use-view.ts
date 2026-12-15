import { useCallback, useEffect, useRef } from 'react';

import type { consoles } from 'arm/hub';

// How long, in milliseconds, the view's middle stands still before the hub is told where it rests.
const REST = 500;

// Written every frame from inside the canvas: the floor point at the centre of the view, where a new obstacle goes (D70). The hub hears it once the view comes to rest, and again for each floor it builds, so the units nearest it run (D187).
const useView = (hub: consoles.Console) => {
  const centreRef = useRef({ x: 0, z: 0 });
  const cornerRef = useRef<HTMLButtonElement>(null);
  const versionsRef = useRef<HTMLButtonElement>(null);
  const clockRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const stop = hub.listen((message) => {
      if (message.type === 'built') {
        hub.send({ type: 'view', at: { ...centreRef.current } });
      }
    });

    return () => {
      stop();
      clearTimeout(clockRef.current);
    };
  }, [hub]);

  const viewed = useCallback(() => {
    clearTimeout(clockRef.current);
    clockRef.current = setTimeout(() => {
      hub.send({ type: 'view', at: { ...centreRef.current } });
    }, REST);
  }, [hub]);

  return { centreRef, cornerRef, versionsRef, viewed };
};

export { useView };
