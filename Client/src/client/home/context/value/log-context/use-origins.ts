import { useEffect, useRef } from 'react';

import type { consoles } from 'arm/hub';

// Each case by the pallet it was first seen on, which names it (D135); a new floor starts it clean.
const useOrigins = (hub: consoles.Console) => {
  const origins = useRef(new Map<string, string>());

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type === 'built') {
        origins.current.clear();

        return;
      }

      if (message.type !== 'board') {
        return;
      }

      message.targets.forEach(({ cases, id }) => {
        cases.forEach((one) => {
          if (!origins.current.has(one.id)) {
            origins.current.set(one.id, id);
          }
        });
      });
    });
  }, [hub]);

  return { origins };
};

export { useOrigins };
