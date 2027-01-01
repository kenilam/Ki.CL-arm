import type { Arm } from 'arm/controller/state';
import * as model from 'arm/model/arm';
import { NUMBERS } from 'arm/policy';
import { SECONDS } from 'arm/policy/joints';

/** One step of the tick: each joint's target ramped from the last tick's to this one's, at a steady speed (D289). */
const ramp = (arm: Arm) => {
  const { following } = arm;

  if (!following) {
    return;
  }

  const { carried, from } = following;
  const left = following.left - 1;
  const share = (NUMBERS.steps - left) / NUMBERS.steps;

  following.left = left;
  arm.drive = {
    joints: model.joints({
      values: from.map((value, index) => {
        return value + (carried.target[index] - value) * share;
      }),
      grip: arm.goal.grip,
    }),
    velocity: model.joints({
      values: from.map((value, index) => {
        return (carried.target[index] - value) / SECONDS;
      }),
      grip: 0,
    }),
    goal: null,
  };
};

export { ramp };
