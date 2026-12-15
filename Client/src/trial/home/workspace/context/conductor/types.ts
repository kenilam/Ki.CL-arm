import type { Point } from 'arm/trial/home/workspace/context/kinematics';
import type { Move, Plan } from 'arm/trial/home/workspace/context/planner';
import type { Case, Note, World } from 'arm/trial/home/workspace/context/spec';

type Job = { target: string; moves: Move[]; move: number; step: number };

type Holding = { own: Case; yaw: number };

type Rider = { z: number; yaw: number };

type Request = {
  world: World;
  target: string;
  pad: Point;
  facing: number;
  holding?: Case;
  reserved: string[];
  touching: boolean;
};

type Planner = { plan: (request: Request, done: (plan: Plan) => void) => void };

type Level = 'confirm' | 'error' | 'info' | 'warning';

type Event =
  | { type: 'note'; note: Note; level: Level }
  | { type: 'refuse'; target: string; across: string[] }
  | { type: 'unpark'; target: string }
  | { type: 'alarm' }
  | { type: 'calm' };

type Frame = {
  pad: Point;
  facing: number;
  delta: number;
  now: number;
  moved: number;
};

type Command = { target: Point; grip: number; facing: number };

export type {
  Command,
  Event,
  Frame,
  Holding,
  Job,
  Level,
  Planner,
  Request,
  Rider,
};
