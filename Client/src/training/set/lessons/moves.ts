import * as arm from 'arm/model/arm';
import { bearing, forward } from 'arm/model/kinematics';
import type { Goal, Reading } from 'arm/policy';
import type { Instruction, Point } from 'arm/protocol';
import { LIFT } from 'arm/training/constants';

import { turn } from './turn';

/** The rules arm's last moves with the case it holds, from wherever it stands (D441): straight to the spot, let go, and straight up; or only up, once the case is let go. */
const moves = ({
  reading: { joints, holding, goal: held },
  goal: { spot },
}: {
  reading: Reading;
  goal: Goal;
}): Instruction[] => {
  if (!held || !spot) {
    throw new Error('A lesson starts with a case and a spot for it');
  }

  const at = arm.joints({ values: joints, grip: 1 });
  const pad = forward(at);

  if (!holding) {
    const up = { at: { ...pad, y: pad.y + LIFT }, facing: bearing(at) };

    return [{ do: 'move', to: up, ease: 'leave' }];
  }

  const hangs = Math.hypot(
    held.at.x - pad.x,
    held.at.y - pad.y,
    held.at.z - pad.z
  );
  const facing = bearing(at) + turn({ held, spot });
  const over = (height: number): Point => {
    return { ...spot.at, y: spot.at.y + hangs + height };
  };

  return [
    { do: 'move', to: { at: over(0), facing }, ease: 'arrive' },
    { do: 'place', case: held.id },
    { do: 'move', to: { at: over(LIFT), facing }, ease: 'leave' },
  ];
};

export { moves };
