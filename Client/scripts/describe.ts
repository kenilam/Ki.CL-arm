import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import * as parse from 'arm/model/description/parse';

const MODELS = path.resolve(import.meta.dirname, '../src/model');

// The code reads description.json, so workers and tests never parse XML.
readdirSync(MODELS)
  .filter((name) => {
    return existsSync(path.join(MODELS, name, 'robot.urdf'));
  })
  .forEach((name) => {
    const folder = path.join(MODELS, name);
    const description = parse.read({
      urdf: readFileSync(path.join(folder, 'robot.urdf'), 'utf8'),
      sidecar: JSON.parse(
        readFileSync(path.join(folder, 'sidecar.json'), 'utf8')
      ),
    });

    writeFileSync(
      path.join(folder, 'description.json'),
      `${JSON.stringify(description, null, 2)}\n`
    );
    console.log(`${name}: ${description.joints.length} joints`);
  });
