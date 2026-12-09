import { useCallback, useRef } from 'react';

import type { consoles } from 'arm/hub';

// The floor holds while the visitor drags a change to its stations, from when the drag starts until the hub has answered the change (D163). A drop's change outlives the drag that brought it, so each holds on its own, and the floor goes on once the last lets go.
const useHoldContext = (hub: consoles.Console) => {
  const open = useRef(0);

  return {
    hold: useCallback(() => {
      let held = true;

      open.current += 1;

      if (open.current === 1) {
        hub.send({ type: 'hold', on: true });
      }

      return () => {
        if (!held) {
          return;
        }

        held = false;
        open.current -= 1;

        if (open.current === 0) {
          hub.send({ type: 'hold', on: false });
        }
      };
    }, [hub]),
  };
};

export { useHoldContext };
