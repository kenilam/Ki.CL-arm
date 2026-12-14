import { useEffect } from 'react';

import type { consoles } from 'arm/hub';

import { HOUR, type Kind } from './constants';

// Counted from the moment each floor's socket opens, until the floor is back here (D215).
const useHour = ({
  hub,
  end,
}: {
  hub: consoles.Console;
  end: (kind: Kind) => void;
}) => {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const unsubscribe = hub.side.subscribe(() => {
      const { on } = hub.side.get();

      if (on === 'starting') {
        timer = setTimeout(() => {
          end('hour');
          hub.local();
        }, HOUR);

        return;
      }

      if (on !== 'local') {
        return;
      }

      clearTimeout(timer);
    });

    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [end, hub]);
};

export { useHour };
