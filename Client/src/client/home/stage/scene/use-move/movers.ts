import { landings } from 'arm/edits';
import * as pile from 'arm/pile';

import { nearest } from 'arm/client/home/context';

import { WITHIN } from 'arm/client/home/stage/scene/constants';
import { OUTLINES } from 'arm/client/home/stage/scene/outlines';

import { relocating } from './relocating';
import type { At, Pressed } from './types';

// What's pressed takes with it, the pallet that keeps it where it is and why, if one does (D164), and where it would land on the floor the hub last answered (D117, D121): the spot nearest its anchor, outlined, and the change that takes it there.
const MOVERS = {
  arm: relocating('arm'),
  belt: relocating('belt'),
  pallet: ({ floor, id }: Pressed) => {
    const spots = landings.pallet({ floor, id });
    const target = floor.targets.find((one) => {
      return one.id === id;
    });
    const why = target ? pile.locked(target) : null;

    return {
      unit: { cells: [], lines: [] },
      stays: why ? { id, why } : null,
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
