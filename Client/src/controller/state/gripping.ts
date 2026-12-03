import type { Arm } from './types';

/** Whether the arm is in the middle of taking or letting go of a case. */
const gripping = ({ plan, state, step }: Arm) => {
  const doing = plan?.instructions[step];

  return state === 'running' && (doing?.do === 'pick' || doing?.do === 'place');
};

export { gripping };
