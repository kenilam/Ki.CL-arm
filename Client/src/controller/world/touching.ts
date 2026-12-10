import type { World } from './types';

// The arm's links never touch each other, and the static shapes round it never each other, so any contact is the arm's.
const touching = ({ data }: World) => {
  return data.ncon > 0;
};

export { touching };
