import { type RefObject, useEffect } from 'react';

import type { consoles } from 'arm/hub';

import type { Kind } from './constants';
import { ending } from './ending';

// Each time the floor comes back here with a code the page didn't ask for while remote mode is on, how it ended (D212), unless it was away (D221) or the runner stopped (D240).
const useEndings = ({
  hub,
  wished,
  away,
  end,
}: {
  hub: consoles.Console;
  wished: RefObject<boolean>;
  away: RefObject<number>;
  end: (kind: Kind) => void;
}) => {
  useEffect(() => {
    let was = hub.side.get();

    return hub.side.subscribe(() => {
      const now = hub.side.get();
      const kind = wished.current
        ? ending({ was, now, away: performance.now() < away.current })
        : null;

      was = now;

      if (!kind) {
        return;
      }

      end(kind);
    });
  }, [away, end, hub, wished]);
};

export { useEndings };
