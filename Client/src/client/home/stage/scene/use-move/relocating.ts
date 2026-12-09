import * as structures from 'arm/hub/structure';

import { landings } from 'arm/client/home/context';

import { WITHIN } from 'arm/client/home/stage/scene/constants';
import { OUTLINES } from 'arm/client/home/stage/scene/outlines';

import type { At, Pressed } from './types';
import { unitStays } from './unit-stays';

// An arm or a belt moves with its whole unit (D125), unless something in it keeps it where it is (D164).
const relocating = (kind: 'arm' | 'belt') => {
  return (pressed: Pressed) => {
    const { floor, id } = pressed;
    const find = landings.unit({ floor, id, kind });
    const unit = structures.unit(
      { ...floor.structure, floor: floor.lines },
      { kind, id }
    );

    return {
      unit,
      stays: unitStays({ ...pressed, kind, unit }),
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

export { relocating };
