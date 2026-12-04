import { useEffect, useRef } from 'react';

import type { consoles } from 'arm/hub';

// Read every frame by each arm's status light, so a ref: the arms that stopped with no way on.
const useAlarmsContext = (hub: consoles.Console) => {
  const alarms = useRef(new Set<string>());

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'event') {
        return;
      }

      if (message.event.type === 'alarm') {
        alarms.current.add(message.arm);

        return;
      }

      if (message.event.type === 'calm') {
        alarms.current.delete(message.arm);
      }
    });
  }, [hub]);

  return { alarms };
};

export { useAlarmsContext };
