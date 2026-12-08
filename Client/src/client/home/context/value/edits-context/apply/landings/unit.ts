import { centre, type Hex, index } from 'arm/grid/hex';

import { near } from 'arm/client/home/context/value/edits-context/apply/near';
import { unitAt } from 'arm/client/home/context/value/edits-context/apply/unit-at';

type Spot = Exclude<ReturnType<typeof unitAt>, { reason: unknown }> & {
  to: Hex;
  centre: { x: number; z: number };
};

// The nearest cell within `within` of a point where a unit could land, each cell checked once a drag (D125).
const unit = ({
  floor,
  id,
  kind,
}: Omit<Parameters<typeof unitAt>[0], 'to'>) => {
  const spots = new Map<string, Spot | null>();
  const spot = (to: Hex) => {
    const key = index(to);

    if (!spots.has(key)) {
      const found = unitAt({ floor, id, kind, to });

      spots.set(
        key,
        'reason' in found ? null : { ...found, to, centre: centre(to) }
      );
    }

    return spots.get(key) ?? null;
  };

  return ({ at, within }: { at: { x: number; z: number }; within: number }) => {
    const found = near({ at }).find((hex) => {
      const { x, z } = centre(hex);

      return Math.hypot(x - at.x, z - at.z) <= within && spot(hex);
    });

    return found ? spot(found) : null;
  };
};

export { unit };
