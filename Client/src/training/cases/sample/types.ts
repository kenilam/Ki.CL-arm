import type { Drive } from 'arm/controller/servo';
import type { Goal, Reading } from 'arm/policy';

/** One record of a rules arm at work: its world as the policy reads it, the goal it works toward, and its motors' state before and after the next 32 ms, its move (D278). */
type Sample = { reading: Reading; goal: Goal; drive: Drive; next: Drive };

export type { Sample };
