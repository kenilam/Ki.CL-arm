import type { before } from 'arm/policy';

type Judged = ReturnType<typeof before>;

/** How a lesson ended, whether the policy's limiter would have cut any of its moves, and its steps: what the policy would read, and the rules arm's move as the policy's numbers. */
type Lesson = {
  verdict: NonNullable<Judged['verdict']>;
  reason: Judged['reason'];
  cut: boolean;
  steps: { observation: number[]; numbers: number[] }[];
};

export type { Lesson };
