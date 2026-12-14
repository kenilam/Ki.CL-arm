import { type RefObject, useEffect } from 'react';

import type { consoles } from 'arm/hub';

import type { Kind } from './constants';
import { ending } from './ending';

// Each time the floor comes back here with a code the page didn't ask for while remote mode is on, how it ended (D212).
const useEndings = ({
  hub,
  wished,
  end,
}: {
  hub: consoles.Console;
  wished: RefObject<boolean>;
  end: (kind: Kind) => void;
}) => {
  useEffect(() => {
    let was = hub.side.get();

    return hub.side.subscribe(() => {
      const now = hub.side.get();
      const kind = wished.current ? ending({ was, now }) : null;

      was = now;

      if (!kind) {
        return;
      }

      end(kind);
    });
  }, [end, hub, wished]);
};

export { useEndings };
