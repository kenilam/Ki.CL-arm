import { useCallback } from 'react';

import { Fiber } from 'arm/three';

// While something on the floor is held, the view stays still and the cursor grips it, or says it can't move (D164).
const useHold = () => {
  const get = Fiber.useThree((state) => {
    return state.get;
  });

  const hold = useCallback(
    (on: boolean, cursor: 'grabbing' | 'not-allowed' = 'grabbing') => {
      const { controls } = get() as unknown as {
        controls: { enabled: boolean } | null;
      };

      if (controls) {
        controls.enabled = !on;
      }

      document.body.style.cursor = on ? cursor : 'grab';
    },
    [get]
  );

  return { hold };
};

export { useHold };
