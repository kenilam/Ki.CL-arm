import type { Vector } from 'arm/grid/layout';
import * as physics from 'arm/physics';
import type { Placement, Point } from 'arm/protocol';
import { edges, onBuffer } from 'arm/station/placement';

import { PAUSE, TRIAL } from './constants';

type Standing = {
  id: string;
  at: Point;
  yaw: number;
  quaternion?: Placement['quaternion'];
};

/** Whether `carried`, let go where it hangs, stays there with every case of `cases` on the pallet of `onto` under it, if any (D179), pausing as it runs (D177). */
function* lands({
  trial,
  carried,
  cases,
  onto,
}: {
  trial: physics.World;
  carried: Standing;
  cases: Standing[];
  onto: Vector[];
}) {
  const pallet = onto.find((one) => {
    return onBuffer(edges(one), carried);
  });

  return yield* physics.holds({
    world: trial,
    cases: [
      carried,
      ...cases.filter((one) => {
        return !!pallet && onBuffer(edges(pallet), one);
      }),
    ],
    seconds: TRIAL,
    every: PAUSE,
  });
}

export { lands };
