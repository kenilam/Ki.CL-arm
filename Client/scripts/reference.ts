import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import * as physics from 'arm/physics';
import { write } from 'arm/training';

const FOLDER = path.resolve(import.meta.dirname, '../../training/arm');

await physics.load();
mkdirSync(FOLDER, { recursive: true });
Object.entries(write()).forEach(([name, text]) => {
  writeFileSync(path.join(FOLDER, name), text);
  console.log(`${name}: ${text.length} bytes`);
});
