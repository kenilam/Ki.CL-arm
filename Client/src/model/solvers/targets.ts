import type { Description } from 'arm/model/description';
import * as chain from 'arm/model/description/chain';
import * as joints from 'arm/model/description/joints';

const sampled = ({ description }: { description: Description }) => {
  return joints
    .sample({ description, count: 300, seed: 11 })
    .map((values, index) => {
      return {
        at: chain.pad({ description, values }),
        facing: ((index % 12) - 6) * 0.5,
      };
    });
};

export { sampled };
