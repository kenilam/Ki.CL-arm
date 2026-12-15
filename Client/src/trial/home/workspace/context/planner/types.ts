import type { Point } from 'arm/trial/home/workspace/context/kinematics';
import type { Waypoint } from 'arm/trial/home/workspace/context/motion';
import type { World } from 'arm/trial/home/workspace/context/spec';

type Move = {
  id: string;
  to: 'belt' | 'buffer';
  from: Point;
  at: Point;
  turned: boolean;
  waypoints: Waypoint[];
};

type Refusal = {
  id: string;
  reason: 'reach' | 'room' | 'way';
  across: string[];
};

type Plan = { moves: Move[]; world: World } | { refused: Refusal };

type Progress = {
  moves: Move[];
  cell: World;
  from: Point;
  facing: number;
  inContact: boolean;
};

export type { Move, Plan, Progress, Refusal };
