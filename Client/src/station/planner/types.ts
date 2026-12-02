import type { Belt, Vector } from 'arm/grid/layout';
import { BUFFER, type Move, type Refusal, type World } from 'arm/station/spec';

type Plan = { moves: Move[]; world: World } | { refused: Refusal };

/** Where a case goes: a belt out, the buffer, or pallets of this cell's own to stack on. */
type Bound = Belt | typeof BUFFER | Vector[];

/** The cases still to be picked up, and where each is bound. */
type Reserved = Record<string, Bound>;

export type { Bound, Plan, Reserved };
