import type { Arm } from 'arm/controller/state';
import * as model from 'arm/model/arm';
import { read } from 'arm/controller/world';
import { after, before, begin, forward, NUMBERS } from 'arm/policy';

import { type Given, goal } from './goal';
import { valve } from './valve';

/**
 * The policy's tick, every 32 ms, in the order training runs it (D343): the
 * world read and the job judged, then, with no verdict, the network's
 * numbers through the limiter and the valve. Gives the verdict, and whether
 * the valve took the case.
 */
const think = (arm: Arm, given: Given) => {
  const { network, world } = arm;

  if (!network) {
    throw new Error(`${arm.id} was given a goal and has no policy`);
  }

  const aim = goal(arm, given);
  const reading = read({
    world,
    vacuum: arm.drive.joints.grip,
    goal: given.case,
  });
  const { verdict, reason, observation, carried } = before({
    reading,
    goal: aim,
    carried: arm.following?.carried ?? {
      ...begin(reading),
      slow: given.slow ? reading.pad.at : null,
    },
  });

  if (verdict) {
    return { verdict, reason, reading, took: false };
  }

  const acted = after({
    reading,
    numbers: forward(network, observation),
    carried,
  });

  arm.following = {
    carried: acted.carried,
    from: carried.target,
    left: NUMBERS.steps,
  };
  arm.goal = model.joints({
    values: acted.carried.target,
    grip: Number(acted.carried.open),
  });
  valve({ arm, event: acted.carried.event, id: given.case });

  return {
    verdict: null,
    reason: null,
    reading,
    took: acted.carried.event === 'take',
  };
};

export { think };
