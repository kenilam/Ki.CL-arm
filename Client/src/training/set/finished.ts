import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import type { files } from './files';
import type { Counts } from './types';

const finished = ({
  set,
  at,
  build,
}: {
  set: string;
  at: ReturnType<typeof files>;
  build: string;
}) => {
  const folder = path.dirname(at.counts(0));
  const counts: Counts[] = existsSync(folder)
    ? readdirSync(folder)
        .filter((name) => {
          return name.endsWith('.json');
        })
        .map((name) => {
          return JSON.parse(readFileSync(path.join(folder, name), 'utf8'));
        })
        .toSorted((one, other) => {
          return one.task - other.task;
        })
    : [];

  if (!counts.length) {
    throw new Error(`${set} has no finished task`);
  }

  const [{ tasks, settings }] = counts;
  const other = counts.filter((one) => {
    return (
      one.build !== build ||
      one.tasks !== tasks ||
      JSON.stringify(one.settings) !== JSON.stringify(settings)
    );
  });
  const missing = Array.from({ length: tasks }, (_unused, task) => {
    return task;
  }).filter((task) => {
    return !counts.some((one) => {
      return one.task === task;
    });
  });

  if (other.length) {
    const named = other.map(({ task }) => {
      return task;
    });

    throw new Error(
      `${set}'s tasks ${named.join(', ')} were written by another build or with other settings`
    );
  }

  if (missing.length) {
    throw new Error(`${set} is missing tasks ${missing.join(', ')}`);
  }

  return counts;
};

export { finished };
