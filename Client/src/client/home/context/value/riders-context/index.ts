import { useEffect, useRef, useState } from 'react';

import type { Outbound, consoles } from 'arm/hub';

type Riding = Pick<
  Extract<Outbound, { type: 'riders' }>,
  'riders' | 'running'
> & { at: number };

// Read every frame, so a ref; `ridden` goes up only when a case gets on or off a line.
const useRidersContext = (hub: consoles.Console) => {
  const riders = useRef(new Map<string, Riding>());
  const [ridden, setRidden] = useState(0);

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'riders') {
        return;
      }

      const before = riders.current.get(message.line)?.riders ?? [];
      const changed =
        before.length !== message.riders.length ||
        before.some(({ id }, at) => {
          return id !== message.riders[at].id;
        });

      riders.current.set(message.line, {
        riders: message.riders,
        running: message.running,
        at: performance.now(),
      });

      if (!changed) {
        return;
      }

      setRidden((count) => {
        return count + 1;
      });
    });
  }, [hub]);

  return { ridden, riders };
};

export { useRidersContext };
