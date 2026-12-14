import type { MjData, MjModel } from '@mujoco/mujoco';

import type { Solids } from 'arm/protocol';

type World = {
  model: MjModel;
  data: MjData;
  /** What the world was built from, its obstacles where they now stand (`shift`). */
  solids: Solids;
  obstacles: Map<number, string>;
  /** Each case's geom, with the case's id, its body and the weld that holds it to the pad. */
  cases: Map<number, { id: string; body: number; weld: number }>;
  /** The case bodies with no case on them, waiting to be woken for one that arrives (`take`, D184). */
  parked: { geom: number; body: number; weld: number }[];
  /** The body of the link the pad is on. */
  pad: number;
  /** The bodies moved by hand that show cases other worlds hold, each by its geom and its place among the moved bodies (D178). */
  spares: { geom: number; mocap: number }[];
  /** Which spare shows each case, by the case's id. */
  shown: Map<string, number>;
  /** The bodies moved by hand that people walking near the arm stand on, each by its geom, its body and its place among the moved bodies (D188). */
  walkers: { geom: number; body: number; mocap: number }[];
  /** Which walker body each person walking near the arm is on, by their id, with their height and their velocity in MuJoCo's axes. */
  walking: Map<string, { index: number; height: number; velocity: number[] }>;
};

/** A world as `save` gives it: MuJoCo's model as bytes and the state its next step starts from, beside what the world keeps of its own. */
type Saved = Omit<World, 'model' | 'data'> & {
  model: Uint8Array;
  state: number[];
};

export type { Saved, World };
