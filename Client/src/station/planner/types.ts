import type { Point } from 'arm/protocol';
import type { Belt, Vector } from 'arm/grid/layout';
import { BUFFER, type Move, type Refusal, type World } from 'arm/station/spec';

type Plan = { moves: Move[]; world: World } | { refused: Refusal };

/** Where a case goes: a belt out, the buffer, or pallets of this cell's own to stack on. */
type Bound = Belt | typeof BUFFER | Vector[];

/** The cases still to be picked up, and where each is bound. */
type Reserved = Record<string, Bound>;

/** A plan as it is played forward: the moves so far, the cell after them, and where the pad is, facing which way, on a case or not. */
type Progress = {
  moves: Move[];
  cell: World;
  from: Point;
  facing: number;
  touching: boolean;
};

export type { Bound, Plan, Progress, Reserved };
