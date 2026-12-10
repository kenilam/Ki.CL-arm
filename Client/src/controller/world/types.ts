import type { DoubleBuffer, IntBuffer, MjData, MjModel } from '@mujoco/mujoco';

type World = {
  model: MjModel;
  data: MjData;
  obstacles: Map<number, string>;
  sites: number[];
  // Each motor aims this many seconds of its reference's speed ahead of it, so the joint tracks it without lag.
  lead: number[];
  hits: { geoms: IntBuffer; distances: DoubleBuffer };
};

export type { World };
