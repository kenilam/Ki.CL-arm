import type { Conductor } from './state';
import type { Command, Frame } from './types';

const hold = ({ state }: Conductor, input: Frame): Command => {
  return {
    target: input.pad,
    grip: state.holding ? 1 : 0,
    facing: input.facing,
  };
};

export { hold };
