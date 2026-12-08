import { useCallback, useRef } from 'react';

import { Fiber } from 'arm/three';

import * as held from './held';
import * as settled from './settled';
import type { Moving } from './types';

// What's being moved across the floor (D121), read every frame by what draws it, so a ref: where it stood, where it's drawn, and how far from that the pointer holds it. It follows the pointer while held, waits on the spot it was let go on until the hub draws it there, and eases back when it lands nowhere or is refused.
const useMovingContext = () => {
  const moving = useRef<Moving | null>(null);

  Fiber.useFrame((_, delta) => {
    settled.spring({ delta, moving });
  });

  return {
    moving,
    grab: useCallback(
      (props: Omit<Parameters<typeof held.grab>[0], 'moving'>) => {
        held.grab({ ...props, moving });
      },
      []
    ),
    drag: useCallback(
      (props: Omit<Parameters<typeof held.drag>[0], 'moving'>) => {
        held.drag({ ...props, moving });
      },
      []
    ),
    letGo: useCallback(
      (props: Omit<Parameters<typeof held.letGo>[0], 'moving'>) => {
        return held.letGo({ ...props, moving });
      },
      []
    ),
    back: settled.back,
    drop: useCallback(
      (props: Omit<Parameters<typeof settled.drop>[0], 'moving'>) => {
        return settled.drop({ ...props, moving });
      },
      []
    ),
  };
};

export { useMovingContext };
export type { Moving };
