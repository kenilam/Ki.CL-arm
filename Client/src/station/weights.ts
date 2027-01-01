import { type Layer, type Network, read } from 'arm/policy';

/** A training run's policy from the page's own server: only the dev server serves them, from `ARM_RUNS_FOLDER` (D370). */
const weights = async (name: string): Promise<Network> => {
  const [layers, numbers] = await Promise.all(
    ['policy.json', 'policy.bin'].map(async (file) => {
      const response = await fetch(`/runs/${name}/${file}`);

      if (!response.ok) {
        throw new Error(`No ${file} for the run ${name}`);
      }

      return response;
    })
  );

  return read({
    ...((await layers.json()) as { layers: Layer[] }),
    numbers: await numbers.arrayBuffer(),
  });
};

export { weights };
