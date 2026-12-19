import { PARTS } from './parts';
import { text } from './text';
import type { Case } from './types';

const outputs = (cases: Record<string, Case<never, never>[]>) => {
  return Object.fromEntries(
    Object.entries(cases).map(([name, list]) => {
      const { output } = PARTS[name as keyof typeof PARTS];
      const written = list.map(({ name: edge, input }) => {
        return { name: edge, input, output: output(input) };
      });

      return [`cases/${name}.json`, text(written)];
    })
  );
};

export { outputs };
