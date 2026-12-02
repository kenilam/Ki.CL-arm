import type { Box, Point } from 'arm/protocol';
import type { Carried } from 'arm/model/body';

/** What a move is checked against: obstacles, and the cases on the pallets. */
type Surroundings = { obstacles: Box[]; cases: Box[] };

/** A transfer asked for: the pad's ends and headings, what hangs from it, what it must keep off, and which way round is short. */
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

/** A way that works: up to `up`, round to `over` the way `way`, tucked by `tuck`. */
type Found = { up: Point; over: Point; way: 1 | -1; tuck: number | null };

export type { Asked, Found, Surroundings };
