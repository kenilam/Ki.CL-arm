import { stages } from './stages';

/**
 * Each joint's target for the next tick from the policy's five numbers
 * (D273): the target it moves to, ramped over the tick (D289), the change let
 * through, which the policy reads as its last action (D268), and whether any
 * rule cut what it asked, which counts against it (D262).
 */
const limit = (given: Parameters<typeof stages>[0]) => {
  const { asked, accelerated, braked, travel, top, sent, next } = stages(given);
  const changed = (one: number[], other: number[]) => {
    return one.some((value, index) => {
      return value !== other[index];
    });
  };

  return {
    target: next,
    change: next.map((value, index) => {
      return value - given.target[index];
    }),
    cut:
      changed(asked, accelerated) ||
      changed(accelerated, braked) ||
      travel > top ||
      changed(sent, next),
  };
};

export { limit, stages };
