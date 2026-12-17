import * as arm from 'arm/model/arm';
import { HOME } from 'arm/model/kinematics';
import { NUMBERS } from 'arm/policy';

const SECONDS = NUMBERS.steps * NUMBERS.tick;

/** Each moving joint's top move in a tick. */
const MOVE = NUMBERS.joints
  .filter(({ type }) => {
    return type !== 'fixed';
  })
  .map(({ limit: { velocity } = { velocity: 0 } }) => {
    return velocity * SECONDS;
  });

/** The rest pose the edges start from, and no change at all. */
const REST = arm.values(HOME);
const STILL = REST.map(() => {
  return 0;
});

export { MOVE, REST, SECONDS, STILL };
