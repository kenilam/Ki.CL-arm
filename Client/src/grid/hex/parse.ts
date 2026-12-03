import type { Hex } from './types';

const parse = (key: string): Hex => {
  const [q, r] = key.split(',').map(Number);

  return { q, r };
};

export { parse };
