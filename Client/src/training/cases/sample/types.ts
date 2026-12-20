import type { Drive } from 'arm/controller/servo';
import type { Goal, Reading } from 'arm/policy';

/** One record of a rules arm at work: its world as the policy reads it, the goal it works toward, its motors' state before and after the next 32 ms, its move (D278), and the tick it was read at on its floor, so records in a row can be found (D351). */
type Sample = {
  reading: Reading;
  goal: Goal;
  drive: Drive;
  next: Drive;
  tick: number;
};

export type { Sample };
