import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import loadMujoco from '@mujoco/mujoco';

import * as parse from 'arm/model/description/parse';
import { write } from 'arm/model/mjcf';

const MODELS = path.resolve(import.meta.dirname, '../src/model');

const mujoco = await loadMujoco();

readdirSync(MODELS)
  .filter((name) => {
    return existsSync(path.join(MODELS, name, 'robot.urdf'));
  })
  .forEach((name) => {
    const folder = path.join(MODELS, name);
    const urdf = readFileSync(path.join(folder, 'robot.urdf'), 'utf8');
    const sidecar = JSON.parse(
      readFileSync(path.join(folder, 'sidecar.json'), 'utf8')
    ) as parse.Sidecar;
    const description = parse.read({ urdf, sidecar });

    writeFileSync(
      path.join(folder, 'description.json'),
      `${JSON.stringify(description, null, 2)}\n`
    );
    writeFileSync(
      path.join(folder, 'robot.xml'),
      write({ actuators: sidecar.actuators, description, mujoco, urdf })
    );
    console.log(`${name}: ${description.joints.length} joints`);
  });
