import { useCallback, useMemo, useRef } from 'react';

import { Fiber, type THREE } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

import type { useInsets } from 'arm/client/home/stage/scene/view/use-insets';

import { ease } from './ease';
import { type Goal, goalOf } from './goal';
import { pointsOf } from './points';
import { useLeave } from './use-leave';

// How fast the view eases onto the floor, per second, and how much farther than that the visitor can zoom out.
const EASE = 4;
const FARTHER = 1.5;

type Props = { insetsRef: ReturnType<typeof useInsets> };
type Orbit = Parameters<typeof ease>[0]['orbit'] & { maxDistance: number };

// Each new floor turns the view to the usual angle and fits it into the room the panel leaves, and it keeps fitting as the panel opens and closes until the view is the visitor's.
const useFit = ({ insetsRef }: Props) => {
  const { built, lines, selected, stations } = useHomeContext();
  const points = useMemo(() => {
    return pointsOf({ lines, stations });
  }, [lines, stations]);
  // A floor is new when the hub builds one, not when a change moves, adds or removes a part of it (D167).
  const builtRef = useRef<number | null>(null);
  // The cover the view was last fitted to: `undefined` before a fit, `null` once the view is the visitor's.
  const fittedRef = useRef<number | null | undefined>(undefined);
  const goalRef = useRef<(Goal & { jump: boolean }) | null>(null);

  useLeave({
    onLeave: useCallback(() => {
      fittedRef.current = null;
      goalRef.current = null;
    }, []),
    selected,
  });

  Fiber.useFrame(({ camera, controls, size }, delta) => {
    const orbit = controls as unknown as Orbit | null;

    if (!orbit || points.length === 0) {
      return;
    }

    const first = builtRef.current === null;

    if (built !== builtRef.current) {
      builtRef.current = built;
      fittedRef.current = undefined;
    }

    const insets = insetsRef.current;

    if (fittedRef.current !== null && fittedRef.current !== insets.cover) {
      const view = camera as THREE.PerspectiveCamera;
      const goal = goalOf({ insets, points, size, view });

      fittedRef.current = insets.cover;
      goalRef.current = { ...goal, jump: first };
      orbit.maxDistance = Math.max(
        goal.radius * FARTHER,
        camera.position.distanceTo(orbit.target)
      );
    }

    const goal = goalRef.current;
    const step = goal?.jump ? 1 : Math.min(1, delta * EASE);

    if (goal && ease({ camera, goal, orbit, step })) {
      goalRef.current = null;
      orbit.maxDistance = goal.radius * FARTHER;
    }
  });
};

export { useFit };
