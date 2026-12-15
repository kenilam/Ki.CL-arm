import { SPEED } from 'arm/trial/home/workspace/context/arm';

import { approach } from './approach';
import { shortest } from './shortest';
import type { Joints } from './types';

/**
 * Moves each joint toward `goal` by no more than its speed allows in `delta`
 * seconds. The lag this gives is what a motor does, and it is what the twin
 * will have to predict.
 *
 * The shoulder, elbow and wrist move together, each the same share of the
 * way, so the pad stays on its path. Moved apart, near full reach the elbow
 * has far more to turn than the shoulder, and the pad sags until it catches up.
 */
const step = (current: Joints, goal: Joints, delta: number): Joints => {
  const limb = (['shoulder', 'elbow', 'wrist'] as const).map((joint) => {
    return goal[joint] - current[joint];
  });
  const share = Math.min(
    1,
    (SPEED.joint * delta) / Math.max(...limb.map(Math.abs), 1e-9)
  );

  return {
    yaw: approach(
      current.yaw,
      current.yaw + shortest(current.yaw, goal.yaw),
      SPEED.yaw * delta
    ),
    shoulder: current.shoulder + limb[0] * share,
    elbow: current.elbow + limb[1] * share,
    wrist: current.wrist + limb[2] * share,
    roll: approach(current.roll, goal.roll, SPEED.joint * delta),
    grip: approach(current.grip, goal.grip, SPEED.grip * delta),
  };
};

export { step };
