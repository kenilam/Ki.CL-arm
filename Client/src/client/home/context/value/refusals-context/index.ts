import { useEffect, useRef } from 'react';

import type { consoles } from 'arm/hub';

// Read every frame by each obstacle's highlight, so refs: each refused case, by arm, with the obstacles in its way, and when each obstacle was last in the way of one.
const useRefusalsContext = (hub: consoles.Console) => {
  const refusals = useRef(new Map<string, string[]>());
  const obstructing = useRef(new Map<string, number>());

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'event') {
        return;
      }

      const { arm, event } = message;

      if (event.type === 'refuse') {
        refusals.current.set(`${arm}:${event.target}`, event.across);
        event.across.forEach((id) => {
          obstructing.current.set(id, performance.now());
        });

        return;
      }

      if (event.type === 'unpark') {
        refusals.current.delete(`${arm}:${event.target}`);
      }
    });
  }, [hub]);

  return { obstructing, refusals };
};

export { useRefusalsContext };
