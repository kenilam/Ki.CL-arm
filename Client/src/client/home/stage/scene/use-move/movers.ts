import * as structures from 'arm/hub/structure';

import { landings, nearest } from 'arm/client/home/context';

import { WITHIN } from 'arm/client/home/stage/scene/constants';
import type { useSceneContext } from 'arm/client/home/stage/scene/context';
import { OUTLINES } from 'arm/client/home/stage/scene/outlines';

type Pressed = {
  floor: ReturnType<typeof useSceneContext>['answered'];
  id: string;
};

type At = { at: { x: number; z: number } };

// An arm or a belt moves with its whole unit (D125).
const relocating = (kind: 'arm' | 'belt') => {
  return ({ floor, id }: Pressed) => {
    const find = landings.unit({ floor, id, kind });

    return {
      unit: structures.unit(
        { ...floor.structure, floor: floor.lines },
        { kind, id }
      ),
      find: ({ at }: At) => {
        const spot = find({ at, within: WITHIN[kind] });

        return spot
          ? {
              spot,
              points: OUTLINES.unit(spot),
              change: { type: 'relocate' as const, kind, id, to: spot.to },
            }
          : null;
      },
    };
  };
};

// What's pressed takes with it, and where it would land on the floor the hub last answered (D117, D121): the spot nearest its anchor, outlined, and the change that takes it there.
const MOVERS = {
  arm: relocating('arm'),
  belt: relocating('belt'),
  pallet: ({ floor, id }: Pressed) => {
    const spots = landings.pallet({ floor, id });

    return {
      unit: { cells: [], lines: [] },
      find: ({ at }: At) => {
        const spot = nearest({ at, spots, within: WITHIN.pallet });

        return spot
          ? {
              spot,
              points: OUTLINES.pallet(spot),
              change: { type: 'move-pallet' as const, id, at: spot.at },
            }
          : null;
      },
    };
  },
};

type Landing = NonNullable<
  ReturnType<ReturnType<(typeof MOVERS)[keyof typeof MOVERS]>['find']>
>;

export { MOVERS };
export type { Landing };
