import type { before } from 'arm/policy';
import type { Cell } from 'arm/training/set/cells';

type Judged = ReturnType<typeof before>;

/** Where a lesson starts: a cell, and whether its arm goes on moving as the cell has it, as one taken from a policy under way does. */
type Start = { cell: Cell; moving: boolean };

/** How a lesson ended, whether the policy's limiter would have cut any of its moves, and its steps: what the policy would read, and the rules arm's move as the policy's numbers. */
type Lesson = {
  verdict: NonNullable<Judged['verdict']>;
  reason: Judged['reason'];
  cut: boolean;
  steps: { observation: number[]; numbers: number[] }[];
};

export type { Lesson, Start };
