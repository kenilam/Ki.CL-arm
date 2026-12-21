import type { Goal } from 'arm/policy/goal';
import type { Reading } from 'arm/policy/reading';

/** What the observation reads, besides the rays (D268): the arm's record, the goal's stage and spot, whether the slow cap is on (D368), and the last action as the limiter let it through, each joint's change and the vacuum number. */
type Given = {
  reading: Pick<
    Reading,
    'joints' | 'speeds' | 'pad' | 'vacuum' | 'holding' | 'goal'
  >;
  goal: Pick<Goal, 'stage' | 'spot'>;
  slow: boolean;
  last: { change: number[]; vacuum: number };
};

export type { Given };
