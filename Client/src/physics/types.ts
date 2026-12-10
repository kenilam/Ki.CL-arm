import type { MjData, MjModel } from '@mujoco/mujoco';

type World = {
  model: MjModel;
  data: MjData;
  obstacles: Map<number, string>;
  /** Each case's geom, with the case's id, its body and the weld that holds it to the pad. */
  cases: Map<number, { id: string; body: number; weld: number }>;
  /** The body of the link the pad is on. */
  pad: number;
};

export type { World };
