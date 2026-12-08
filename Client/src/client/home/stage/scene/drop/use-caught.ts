import { useCallback } from 'react';

import { nearest } from 'arm/client/home/context';
import type { Kind } from 'arm/client/home/kinds';

import { WITHIN } from 'arm/client/home/stage/scene/constants';
import { useSceneContext } from 'arm/client/home/stage/scene/context';
import { OUTLINES } from 'arm/client/home/stage/scene/outlines';

// The spot a dragged pallet or belt would land on where the pointer is, outlined, and whether a kind can be let go there at all: an arm can anywhere (D117).
const useCaught = () => {
  const { show, spots } = useSceneContext();

  const catchAt = useCallback(
    ({ at, kind }: { at: { x: number; z: number } | null; kind: Kind }) => {
      const CATCHES = {
        arm: () => {
          return { found: at !== null, outline: null };
        },
        pallet: () => {
          const spot = at
            ? nearest({ at, spots: spots.pallet, within: WITHIN.pallet })
            : null;

          return {
            found: spot !== null,
            outline: spot ? { spot, points: OUTLINES.pallet(spot) } : null,
          };
        },
        belt: () => {
          const spot = at
            ? nearest({ at, spots: spots.belt, within: WITHIN.belt })
            : null;

          return {
            found: spot !== null,
            outline: spot ? { spot, points: OUTLINES.belt(spot) } : null,
          };
        },
      };
      const { found, outline } = CATCHES[kind]();

      show(outline);

      return found;
    },
    [show, spots]
  );

  return {
    catchAt,
    release: useCallback(() => {
      show(null);
    }, [show]),
  };
};

export { useCaught };
