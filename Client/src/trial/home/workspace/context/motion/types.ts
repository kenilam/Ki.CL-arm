import type { Carried } from 'arm/trial/home/workspace/context/body';
import type { Point } from 'arm/trial/home/workspace/context/kinematics';
import type { Solid } from 'arm/trial/home/workspace/context/solid';

type Waypoint = {
  target: Point;
  facing: number;
  ease: 'arrive' | 'leave' | 'swing';
  action?: 'pick' | 'place';
};

type Surroundings = { obstacles: Solid[]; cases: Solid[] };

type Asked = {
  from: Point;
  to: Point;
  facing: [number, number];
  carried: Carried | undefined;
  surroundings: Surroundings;
  highest: number;
  ends: { rise: boolean; fall: boolean };
  hanging: number;
  shortWay: 1 | -1;
};

type Found = { up: Point; over: Point; way: 1 | -1; tuck: number | null };

export type { Asked, Found, Surroundings, Waypoint };
