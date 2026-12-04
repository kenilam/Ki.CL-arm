import { useEffect } from 'react';

import { Fiber } from 'arm/three';

import type { useHomeContext } from 'arm/client/home/context';

type Orbit = {
  addEventListener: (type: 'start', listener: () => void) => void;
  removeEventListener: (type: 'start', listener: () => void) => void;
};

type Props = Pick<ReturnType<typeof useHomeContext>, 'selected'> & {
  onLeave: () => void;
};

// The view becomes the visitor's on their first turn or zoom, or once they select something.
const useLeave = ({ onLeave, selected }: Props) => {
  const orbit = Fiber.useThree((state) => {
    return state.controls;
  }) as unknown as Orbit | null;

  useEffect(() => {
    if (selected) {
      onLeave();
    }

    orbit?.addEventListener('start', onLeave);

    return () => {
      orbit?.removeEventListener('start', onLeave);
    };
  }, [onLeave, orbit, selected]);
};

export { useLeave };
