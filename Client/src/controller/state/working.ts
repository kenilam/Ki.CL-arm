import type { Arm } from './types';

/**
 * The case the arm is taking or setting down: in the pick or place under
 * way, the move down onto it, or the move back up from it, which in a plan
 * that starts by rising is the case the last plan left the pad on.
 */
const working = ({ plan, step, handled }: Arm) => {
  const instructions = plan?.instructions ?? [];
  const doing = instructions[step];
  const at =
    doing?.do === 'move'
      ? { arrive: step + 1, leave: step - 1, swing: -1 }[doing.ease]
      : step;
  const one = instructions[at];

  if (one?.do === 'pick' || one?.do === 'place') {
    return one.case;
  }

  return doing?.do === 'move' && doing.ease === 'leave' && at < 0
    ? handled
    : null;
};

export { working };
