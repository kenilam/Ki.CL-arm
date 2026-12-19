import type { Carried, Goal, Reading } from 'arm/policy';

type Chain = {
  slow: boolean;
  carried: Carried;
  ticks: { reading: Reading; goal: Goal; numbers: number[] }[];
};

export type { Chain };
