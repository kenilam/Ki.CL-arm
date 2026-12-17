import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { findPackageJSON } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/** The engine's folders in `Client/src`, the code the page and the runner both run; the same list as the engine's lint rule in `.oxlintrc.json`. */
const ENGINE = [
  'controller',
  'grid',
  'hub',
  'model',
  'physics',
  'policy',
  'protocol',
  'station',
  'walker',
];

/** The packages the engine imports, whose versions change what it does and what its saved state holds. */
const PACKAGES = ['@mujoco/mujoco', '@msgpack/msgpack'];

const files = (folder: string): string[] => {
  return readdirSync(folder, { withFileTypes: true })
    .flatMap((entry) => {
      const file = path.join(entry.parentPath, entry.name);

      return entry.isDirectory() ? files(file) : [file];
    })
    .filter((file) => {
      return !file.endsWith('.test.ts');
    });
};

/**
 * The build a floor's socket checks (D195): a hash of the engine's files and
 * the versions of the packages it imports, from the repo at `root`. The page
 * and the runner can talk when theirs are the same, so a release that leaves
 * the engine alone leaves remote floors running.
 */
export const build = ({ root }: { root: string }) => {
  const source = path.join(root, 'Client/src');
  const hash = createHash('sha256');

  PACKAGES.forEach((name) => {
    const found = findPackageJSON(name, pathToFileURL(`${source}/`));
    const { version } = JSON.parse(readFileSync(found!, 'utf8'));

    hash.update(`${name}@${version}\n`);
  });

  ENGINE.flatMap((folder) => {
    return files(path.join(source, folder));
  })
    .map((file) => {
      return path.relative(source, file);
    })
    .sort()
    .forEach((file) => {
      hash.update(`${file}\0`).update(readFileSync(path.join(source, file)));
    });

  return hash.digest('hex').slice(0, 16);
};
