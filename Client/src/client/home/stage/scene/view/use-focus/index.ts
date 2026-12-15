import { useRef } from 'react';

import { Fiber } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

import { useSceneContext } from 'arm/client/home/stage/scene/context';
import type { useInsets } from 'arm/client/home/stage/scene/view/use-insets';

import { follow } from './follow';
import { framed } from './framed';
import { goalOf } from './goal';
import { refit } from './refit';
import { step } from './step';
import type { Goal, Orbit } from './types';

// How fast the view eases onto what's selected, per second.
const EASE = 5;

type Props = { insetsRef: ReturnType<typeof useInsets> };

// A new selection turns the view to it, centres it and fits it in the room the panel leaves. A move leaves the view where it is unless part of what it took has gone out of sight, and a selection the move renamed isn't a new one (D167). A selected walker is followed as it walks (D188).
const useFocus = ({ insetsRef }: Props) => {
  const { selected, ...floor } = useHomeContext();
  const { moved, moving, walkedRef } = useSceneContext();
  const goalRef = useRef<Goal | null>(null);
  const seenRef = useRef(moved);
  // What the view last turned to: what's selected moving as an arm works doesn't move the view.
  const focusedRef = useRef<string | null>(null);

  Fiber.useFrame(({ camera, controls, scene, size }, delta) => {
    const orbit = controls as unknown as Orbit | null;
    const settling = moved !== seenRef.current;

    // Read once the drag is over, when the hub has drawn what it took where it went.
    if (orbit && settling && !moving.current) {
      const goal = moved
        ? refit({
            cover: insetsRef.current.cover,
            floor,
            id: moved.id,
            orbit,
            view: { camera, scene },
            width: size.width,
          })
        : null;

      seenRef.current = moved;
      focusedRef.current = selected;
      goalRef.current = goal ?? goalRef.current;
    }

    if (orbit && !settling && selected !== focusedRef.current) {
      const framing = selected ? framed({ ...floor, selected }) : null;

      focusedRef.current = selected;
      goalRef.current = framing
        ? goalOf({ framing, orbit, view: { camera, scene } })
        : null;
    }

    follow({ camera, goal: goalRef.current, orbit, walked: walkedRef.current });

    const goal = goalRef.current;

    if (!orbit || !goal) {
      return;
    }

    const ease = Math.min(1, delta * EASE);

    if (step({ camera, ease, goal, orbit, insets: insetsRef.current, size })) {
      goalRef.current = null;
    }
  });
};

export { useFocus };
