import type { Hex } from 'arm/grid/hex';
import type { Belt } from 'arm/grid/layout';
import type { instructions } from 'arm/station/planner';
import type { Move } from 'arm/station/spec';

/**
 * A case asked for: the belt it leaves by, or none when it stays here and
 * goes onto this cell's own pallets; the cell it's bound for; and the
 * pallet whose plan asked, or the buffer's own queue, if either did.
 */
type Order = {
  target: string;
  belt: Belt | null;
  to: Hex | null;
  of: string | null;
};

/** A job under way: what was asked for, the moves that do it, and how the arm was told. */
type Job = Order &
  ReturnType<typeof instructions> & {
    moves: Move[];
    /** How many of the moves' instructions the arm was past when this was sent. */
    skip: number;
    revision: number;
    /** Gates already opened, so the arm isn't told twice. */
    opened: Set<string>;
    /** Its case was taken off the queue while the arm took or let go of a case: the job ends once that grip is done (D130). */
    dropped?: boolean;
  };

export type { Job, Order };
