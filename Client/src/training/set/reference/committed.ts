import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import type { Cell } from 'arm/training/set/cells';

import { FILE } from './constants';

const committed = (folder: string): Cell[] | null => {
  const file = path.join(folder, FILE);

  return existsSync(file)
    ? JSON.parse(readFileSync(file, 'utf8')).cells.map(
        ({ cell }: { cell: Cell }) => {
          return cell;
        }
      )
    : null;
};

export { committed };
