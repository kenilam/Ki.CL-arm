import type { Network } from './types';

const ACTIVATIONS = {
  elu: (value: number) => {
    return value > 0 ? value : Math.expm1(value);
  },
};

/** The policy's six numbers for what it reads (D264). It runs every 32 ms on each arm's thread, so the sums are plain loops. */
const forward = (network: Network, observation: number[]) => {
  let inputs = Float64Array.from(observation);

  for (const { weights, bias, activation } of network) {
    const width = inputs.length;
    const outputs = new Float64Array(bias.length);

    if (weights.length !== width * bias.length) {
      throw new Error(
        `The policy reads ${weights.length / bias.length} numbers, not ${width}`
      );
    }

    for (let row = 0; row < bias.length; row += 1) {
      let sum = bias[row];

      for (let column = 0; column < width; column += 1) {
        sum += weights[row * width + column] * inputs[column];
      }

      outputs[row] = activation ? ACTIVATIONS[activation](sum) : sum;
    }

    inputs = outputs;
  }

  return Array.from(inputs);
};

export { forward };
