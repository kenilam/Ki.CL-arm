import { BEGIN } from 'arm/policy/judge';
import type { Reading } from 'arm/policy/reading';

import type { Carried } from './types';

const begin = ({
  joints,
  vacuum,
}: Pick<Reading, 'joints' | 'vacuum'>): Carried => {
  return {
    judged: BEGIN,
    target: joints,
    change: joints.map(() => {
      return 0;
    }),
    open: vacuum > 0,
    event: null,
    vacuum: 0,
    slow: null,
  };
};

export { begin };
