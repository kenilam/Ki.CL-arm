import * as model from 'arm/model/arm';
import { begin, type Reading } from 'arm/policy';
import { SECONDS } from 'arm/policy/joints';

import type { Start } from './types';

/** What the policy carries into a lesson's first tick: nothing from an arm at rest, and from a `moving` one its targets, their last change and the valve as it was left. */
const carry = ({
  cell: { arm, picked },
  moving,
  first,
}: Start & { first: Reading }) => {
  const fresh = begin(first);
  const judged = { ...fresh.judged, picked };

  if (!moving) {
    return { ...fresh, judged };
  }

  return {
    ...fresh,
    judged,
    target: model.values(arm.drive.joints),
    change: model.values(arm.drive.velocity).map((speed) => {
      return speed * SECONDS;
    }),
    vacuum: arm.holding ? 1 : -1,
  };
};

export { carry };
