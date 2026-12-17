import type { World } from 'arm/physics';

type Command =
  | { do: 'place'; joints: number[] }
  | { do: 'ramp'; joints: number[]; seconds: number }
  | { do: 'hold'; seconds: number; note: string; body?: string }
  | { do: 'grip'; body: string; payload: boolean; note: string }
  | { do: 'release'; body: string };

type Pose = { at: number[]; turn: number[] };

type Note =
  | { joints: number[]; settle: number; pad: Pose; body?: Pose }
  | { weld: number[] };

type Handlers = {
  [Kind in Command['do']]: (
    world: World,
    command: Extract<Command, { do: Kind }>
  ) => [string, Note][];
};

export type { Command, Handlers, Note, Pose };
