import type { Layer, Network } from './types';

/** A run's two files as the network they hold (D352): the floats are viewed where they are, little-endian as every machine we run on keeps them. */
const read = ({
  layers,
  numbers,
}: {
  layers: Layer[];
  numbers: ArrayBuffer;
}): Network => {
  return layers.map(({ shape: [rows, columns], at, activation }) => {
    const from = at * Float32Array.BYTES_PER_ELEMENT;

    return {
      weights: new Float32Array(numbers, from, rows * columns),
      bias: new Float32Array(
        numbers,
        from + rows * columns * Float32Array.BYTES_PER_ELEMENT,
        rows
      ),
      activation,
    };
  });
};

export { read };
