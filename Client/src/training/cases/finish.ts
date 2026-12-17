import { CASES } from 'arm/training/constants';

import type { Case, Part } from './types';

/** A part's cases from its candidates (D269, D287): the sampled ones within the part's tolerance of a bar dropped, `CASES.count` of the rest picked at random, and every edge kept, each with the engine's output. An edge within its tolerance is an error. */
const finish = <Input, Output>({
  part,
  candidates,
  tolerance,
}: {
  part: Part<Input, Output>;
  candidates: Omit<Case<Input, Output>, 'output'>[];
  tolerance: Record<string, number>;
}): Case<Input, Output>[] => {
  const near = (input: Input) => {
    return Object.entries(part.bars(input)).some(([bar, distance]) => {
      return distance <= tolerance[bar];
    });
  };
  const edges = candidates.filter(({ name }) => {
    return name !== 'sampled';
  });
  const blurred = edges.filter(({ input }) => {
    return near(input);
  });

  if (blurred.length) {
    throw new Error(
      `Edges within their tolerance: ${blurred
        .map(({ name }) => {
          return name;
        })
        .join(', ')}`
    );
  }

  const sampled = candidates
    .filter(({ name, input }) => {
      return name === 'sampled' && !near(input);
    })
    .map((one) => {
      return { one, order: Math.random() };
    })
    .toSorted((first, second) => {
      return first.order - second.order;
    })
    .slice(0, CASES.count)
    .map(({ one }) => {
      return one;
    });

  return [...sampled, ...edges].map(({ name, input }) => {
    return { name, input, output: part.output(input) };
  });
};

export { finish };
