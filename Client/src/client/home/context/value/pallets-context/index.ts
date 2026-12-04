import { useEffect, useState } from 'react';

import type { Vector } from 'arm/grid/layout';
import type { consoles } from 'arm/hub';

const usePalletsContext = (hub: consoles.Console) => {
  const [outbound, setOutbound] = useState<Record<string, Vector[]>>({});

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'event' || message.event.type !== 'pallet') {
        return;
      }

      const { arm, event } = message;

      setOutbound((current) => {
        return { ...current, [arm]: [...(current[arm] ?? []), event.at] };
      });
    });
  }, [hub]);

  return { outbound };
};

export { usePalletsContext };
