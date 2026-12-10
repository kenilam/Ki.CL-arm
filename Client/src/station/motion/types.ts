import type { Box, Point } from 'arm/protocol';
import type * as physics from 'arm/physics';
import type { Case } from 'arm/station/spec';

/** A case on the pad, as `physics.meets` hangs it, with its size. */
type Carried = physics.Carried & { size: Case['size'] };

/** What a move is checked against, in `scratch`: the obstacles the station knows of, and the cases standing round the arm. */
type Surroundings = {
  scratch: physics.World;
  obstacles: Box[];
  cases: Case[];
};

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

export type { Asked, Carried, Found, Surroundings };
