import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { parse } from 'arm/model/description/parse';

const MODELS = path.resolve(import.meta.dirname, '../src/model');

readdirSync(MODELS, { withFileTypes: true })
  .filter((entry) => {
    return existsSync(path.join(MODELS, entry.name, 'robot.urdf'));
  })
  .forEach(({ name }) => {
    const folder = path.join(MODELS, name);
    const description = parse(
      readFileSync(path.join(folder, 'robot.urdf'), 'utf8'),
      JSON.parse(readFileSync(path.join(folder, 'sidecar.json'), 'utf8'))
    );

    writeFileSync(
      path.join(folder, 'description.json'),
      `${JSON.stringify(description, null, 2)}\n`
    );
    console.log(`${name}: ${description.joints.length} joints`);
  });
