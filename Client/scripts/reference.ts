import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import * as physics from 'arm/physics';
import { write } from 'arm/training';
import { read } from 'arm/training/cases';
import { committed, sample } from 'arm/training/set';

const FOLDER = path.resolve(import.meta.dirname, '../../training/arm');

await physics.load();
Object.entries(
  write({
    cases: read(path.join(FOLDER, 'cases')),
    cells: committed(FOLDER) ?? sample(),
  })
).forEach(([name, text]) => {
  const file = path.join(FOLDER, name);

  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
  console.log(`${name}: ${text.length} bytes`);
});
