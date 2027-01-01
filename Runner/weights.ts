import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { type Layer, type Network, read } from 'arm/policy';

/** A training run's policy from `ARM_RUNS_FOLDER`, which only a runner beside a dev server has (D370). The name comes from a page, so it may only be a folder's. */
export async function weights(name: string): Promise<Network> {
  const folder = process.env.ARM_RUNS_FOLDER;

  if (!folder || !/^[\w-]+$/.test(name)) {
    throw new Error('The runner has no such policy');
  }

  const [layers, numbers] = await Promise.all(
    ['policy.json', 'policy.bin'].map((file) => {
      return readFile(path.join(folder, name, file));
    })
  );

  return read({
    ...(JSON.parse(layers.toString()) as { layers: Layer[] }),
    // A small file's buffer is a view into a shared one, so its own bytes are copied out.
    numbers: new Uint8Array(numbers).buffer,
  });
}
