import type { Given, Judged } from 'arm/policy/judge';
import type { Point } from 'arm/protocol';

type Carried = {
  judged: Judged;
  target: number[];
  change: number[];
  open: boolean;
  event: Given['event'];
  vacuum: number;
  slow: Point | null;
};

export type { Carried };
