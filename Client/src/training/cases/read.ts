import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { PARTS } from './parts';
import type { Case } from './types';

/** The cases committed in `folder`, by part, for each part that has a file there. */
const read = (folder: string) => {
  return Object.fromEntries(
    Object.keys(PARTS).flatMap((name) => {
      const file = path.join(folder, `${name}.json`);

      return existsSync(file)
        ? [
            [
              name,
              JSON.parse(readFileSync(file, 'utf8')) as Case<never, never>[],
            ],
          ]
        : [];
    })
  );
};

export { read };
