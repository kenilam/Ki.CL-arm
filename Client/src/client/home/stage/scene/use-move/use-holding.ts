import { useEffect, useRef } from 'react';

import { useSceneContext } from 'arm/client/home/stage/scene/context';

import { dragged } from './dragged';

type Point = Parameters<typeof dragged>[0]['at'];

// The floor holds once the pointer drags what it pressed, and goes on once the hub has answered where it was let go (D163), or if it's gone first.
const useHolding = () => {
  const { hold } = useSceneContext();
  const release = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      release.current?.();
    };
  }, []);

  return {
    drag: ({ at, press }: { at: Point; press: Point }) => {
      if (!release.current && dragged({ at, press })) {
        release.current = hold();
      }
    },
    // What lets the floor go on once the change is answered.
    end: () => {
      const holding = release.current;

      release.current = null;

      return () => {
        holding?.();
      };
    },
  };
};

export { useHolding };
