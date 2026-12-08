import { useRef } from 'react';

import { Fiber } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

import type { useCover } from 'arm/client/home/stage/scene/view/use-cover';

import { framed } from './framed';
import { goalOf } from './goal';
import { step } from './step';
import type { Goal, Orbit } from './types';

// How fast the view eases onto what's selected, per second.
const EASE = 5;

type Props = { coverRef: ReturnType<typeof useCover> };

// A new selection turns the view to it, centres it and fits it in the room the panel leaves.
const useFocus = ({ coverRef }: Props) => {
  const { lines, obstacles, selected, stations, structure, targets } =
    useHomeContext();
  const goalRef = useRef<Goal | null>(null);
  // Only a new selection moves the view; what's selected moving, under a drag or as an arm works, doesn't.
  const focusedRef = useRef<string | null>(null);

  Fiber.useFrame(({ camera, controls, scene, size }, delta) => {
    const orbit = controls as unknown as Orbit | null;

    if (orbit && selected !== focusedRef.current) {
      const framing = selected
        ? framed({ lines, obstacles, selected, stations, structure, targets })
        : null;

      focusedRef.current = selected;
      goalRef.current = framing
        ? goalOf({ framing, orbit, view: { camera, scene } })
        : null;
    }

    const goal = goalRef.current;

    if (!orbit || !goal) {
      return;
    }

    const ease = Math.min(1, delta * EASE);

    if (step({ camera, cover: coverRef.current, ease, goal, orbit, size })) {
      goalRef.current = null;
    }
  });
};

export { useFocus };
