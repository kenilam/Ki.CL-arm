import type { DoubleBuffer, IntBuffer, MjData, MjModel } from '@mujoco/mujoco';

type World = {
  model: MjModel;
  data: MjData;
  obstacles: Map<number, string>;
  /** Each case's geom, with the case's id, its body and the weld that holds it to the pad. */
  cases: Map<number, { id: string; body: number; weld: number }>;
  /** The body of the link the pad is on. */
  pad: number;
  sites: number[];
  // Each motor aims this many seconds of its reference's speed ahead of it, so the joint tracks it without lag.
  lead: number[];
  hits: { geoms: IntBuffer; distances: DoubleBuffer };
};

export type { World };
