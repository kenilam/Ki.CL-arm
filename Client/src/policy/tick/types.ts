import type { Given, Judged } from 'arm/policy/judge';

type Carried = {
  judged: Judged;
  target: number[];
  change: number[];
  open: boolean;
  event: Given['event'];
  vacuum: number;
};

export type { Carried };
