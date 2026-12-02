import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import type { Description } from 'arm/model/description';

const ROOT = import.meta.dirname;

const names = () => {
  return readdirSync(ROOT).filter((name) => {
    return existsSync(path.join(ROOT, name, 'robot.urdf'));
  });
};

const read = ({ name, file }: { name: string; file: string }) => {
  return readFileSync(path.join(ROOT, name, file), 'utf8');
};

const descriptions = () => {
  return names().map((name) => {
    return JSON.parse(read({ name, file: 'description.json' })) as Description;
  });
};

export { descriptions, names, read };
