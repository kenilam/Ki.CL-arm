import type { Sample } from 'arm/training/cases/sample';

/** One case a part is checked on (D269): its input, named `sampled` or for the edge it sits on, and the engine's output for it. */
type Case<Input, Output> = { name: string; input: Input; output: Output };

/**
 * A part the cases check: how many sampled inputs it keeps; the inputs it is
 * tried on, sampled from rules floors and written at its edges; how far an
 * input sits from each of its bars, in each bar's unit, which its measured
 * tolerance is kept in; and the engine's output. Its functions are methods, so every part is a
 * `Part<unknown, unknown>` for the script that writes them all.
 */
type Part<Input, Output> = {
  count: number;
  candidates(samples: Sample[]): Omit<Case<Input, Output>, 'output'>[];
  bars(input: Input): Record<string, number>;
  output(input: Input): Output;
};

export type { Case, Part };
