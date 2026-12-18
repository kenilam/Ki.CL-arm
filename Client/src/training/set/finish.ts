import { existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import * as physics from 'arm/physics';
import { RECIPES } from 'arm/training/constants';
import { scene } from 'arm/training/scene';

import { files } from './files';
import { finished } from './finished';
import { most, names, parked } from './stock';

const finish = ({
  folder,
  set,
  build,
}: {
  folder: string;
  set: string;
  build: string;
}) => {
  const at = files({ folder, set });

  if (existsSync(at.index)) {
    throw new Error(`${set} is finished`);
  }

  const counts = finished({ set, at, build });
  const [{ tasks, settings }] = counts;
  const stock = most(
    counts.map((one) => {
      return one.stock;
    })
  );
  const made = scene(parked(stock));
  const index = {
    set,
    build,
    settings: { ...settings, tasks, recipes: RECIPES },
    files: counts.map(({ task, cells }) => {
      return { file: path.relative(at.root, at.cells(task)), cells };
    }),
    stock,
    names: names(stock),
  };

  physics.free(made.world);
  writeFileSync(at.scene, made.xml);
  writeFileSync(at.index, `${JSON.stringify(index, null, 2)}\n`);

  return index;
};

export { finish };
