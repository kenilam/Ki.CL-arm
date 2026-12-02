import type { Hex } from './types';

const index = ({ q, r }: Hex) => {
  return `${q},${r}`;
};

export { index };
