import { useCallback } from 'react';

import { Fiber } from 'arm/three';

// While something on the floor is held, the view stays still and the cursor grips.
const useHold = () => {
  const get = Fiber.useThree((state) => {
    return state.get;
  });

  const hold = useCallback(
    (on: boolean) => {
      const { controls } = get() as unknown as {
        controls: { enabled: boolean } | null;
      };

      if (controls) {
        controls.enabled = !on;
      }

      document.body.style.cursor = on ? 'grabbing' : 'grab';
    },
    [get]
  );

  return { hold };
};

export { useHold };
