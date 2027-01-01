import { ramp, think } from 'arm/controller/follow';
import type { Arm } from 'arm/controller/state';
import type { Instruction } from 'arm/protocol';

import { complete } from './complete';
import { failed } from './failed';

/** One step of the arm following its policy toward a goal (D267). The take ends as the valve takes the case, and the job goes on into the set, which ends with the judge's word. */
const follow = (
  arm: Arm,
  instruction: Extract<Instruction, { do: 'take' | 'set' }>
) => {
  if (!arm.following?.left) {
    const { verdict, reason, reading, took } = think(arm, instruction);

    if (verdict === 'done') {
      complete(arm);

      return;
    }

    if (reason) {
      failed({ arm, reason, id: instruction.case, reading });

      return;
    }

    if (took) {
      complete(arm);
    }
  }

  ramp(arm);
};

export { follow };
