/** A layer as `policy.json` names it: its shape, outputs then inputs, its activation, and where its numbers start in `policy.bin` (D352). */
type Layer = {
  shape: [number, number];
  at: number;
  activation: 'elu' | null;
};

/** The policy's layers, each with its weights, row by row, and its bias. */
type Network = {
  weights: Float32Array;
  bias: Float32Array;
  activation: Layer['activation'];
}[];

export type { Layer, Network };
