import { NUMBERS } from './numbers';

/** The time between the policy's actions, 32 ms (D267). */
const SECONDS = NUMBERS.steps * NUMBERS.tick;

/** Each moving joint's limits, a continuous joint's at either infinity, its top speed, and the most it moves and changes its move in a tick. */
const JOINTS = NUMBERS.joints
  .filter(({ type }) => {
    return type !== 'fixed';
  })
  .map(({ name, limit }) => {
    if (!limit) {
      throw new Error(`${name} has no top speed`);
    }

    return {
      lower: limit.lower ?? -Infinity,
      upper: limit.upper ?? Infinity,
      velocity: limit.velocity,
      move: limit.velocity * SECONDS,
      most: limit.acceleration * SECONDS ** 2,
      acceleration: limit.acceleration,
    };
  });

export { JOINTS, SECONDS };
