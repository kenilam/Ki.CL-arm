import type { Sample } from 'arm/training/cases/sample';
import { CASES } from 'arm/training/constants';

const chains = (samples: Sample[]) => {
  const { length } = CASES.chains;
  const runs: Sample[][] = [];

  samples.forEach((sample, index) => {
    const last = runs.at(-1);

    if (last && sample.tick === samples[index - 1].tick + 1) {
      last.push(sample);

      return;
    }

    runs.push([sample]);
  });

  return runs.flatMap((one) => {
    return Array.from({ length: Math.floor(one.length / length) }, (_, at) => {
      return one.slice(at * length, (at + 1) * length);
    });
  });
};

export { chains };
