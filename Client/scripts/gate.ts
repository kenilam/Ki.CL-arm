import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { FLOORS, gate } from 'arm/gate';
import * as physics from 'arm/physics';
import { type Layer, read } from 'arm/policy';

const {
  values: { weights, preset: name },
} = parseArgs({
  options: { weights: { type: 'string' }, preset: { type: 'string' } },
});
const preset = name && FLOORS[name];

if (!weights || !preset) {
  throw new Error(
    `Run gate with --weights <folder> --preset <${Object.keys(FLOORS).join('|')}>`
  );
}

const { layers } = JSON.parse(
  readFileSync(path.join(weights, 'policy.json'), 'utf8')
) as { layers: Layer[] };

await physics.load();

const rows = gate({
  preset,
  // A small file's buffer is a view into a shared one, so its own bytes are copied out.
  network: read({
    layers,
    numbers: new Uint8Array(readFileSync(path.join(weights, 'policy.bin')))
      .buffer,
  }),
  played: (seed, counts) => {
    console.log(`${name} seed ${seed} ${JSON.stringify(counts)}`);
  },
});

console.table(rows);

if (
  rows.some(({ passes }) => {
    return !passes;
  })
) {
  console.error(`${name}: the policy falls short of the rules floor`);
  process.exitCode = 1;
}
