import { stages } from './stages';

/**
 * Each joint's target for the next tick from the policy's five numbers
 * (D273, D377): the target it moves to, ramped over the tick (D289), the
 * change let through, which the policy reads as its last action (D268), and
 * whether the top speed, braking, the pad's cap or the band cut what it
 * asked, which counts against it (D262, D381).
 */
const limit = (given: Parameters<typeof stages>[0]) => {
  const { asked, capped, braked, travel, top, sent, next } = stages(given);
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
      changed(asked, capped) ||
      changed(capped, braked) ||
      travel > top ||
      changed(sent, next),
  };
};

export { limit, stages };
