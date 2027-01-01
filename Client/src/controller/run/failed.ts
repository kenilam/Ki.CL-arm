import type { Arm } from 'arm/controller/state';
import * as physics from 'arm/physics';
import type { before, Reading } from 'arm/policy';

import { missed } from './missed';
import { protect } from './protect';
import { touched } from './touched';

type Reason = NonNullable<ReturnType<typeof before>['reason']>;

/** What each way the policy's job fails does: a protective stop, saying why (D267, D368). */
const FAILED: Record<
  Reason,
  (arm: Arm, given: { id: string; reading: Reading }) => void
> = {
  touch: (arm, { id }) => {
    touched(arm, physics.touches({ world: arm.world, target: id }));
  },
  seen: (arm, { reading }) => {
    const known = arm.plan?.known ?? [];

    protect(arm, 'sensor', [
      ...new Set(
        reading.sensors.flatMap(({ seen }) => {
          return seen.filter((id) => {
            return !known.includes(id);
          });
        })
      ),
    ]);
  },
  missed,
  dropped: (arm) => {
    protect(arm, 'stall', ['dropped']);
  },
  stalled: (arm) => {
    protect(arm, 'stall', ['stall']);
  },
  late: (arm) => {
    protect(arm, 'stall', ['late']);
  },
};

const failed = ({
  arm,
  reason,
  ...given
}: {
  arm: Arm;
  reason: Reason;
  id: string;
  reading: Reading;
}) => {
  FAILED[reason](arm, given);
};

export { failed };
