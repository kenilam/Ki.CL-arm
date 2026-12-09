// Grid
import type { Child } from 'arm/grid/child';
import type { Hex } from 'arm/grid/hex';

// Station
import type { Case } from 'arm/station/spec';

/**
 * A pallet on the floor: where it stands, where its cases are bound, and
 * the order they go in, which can change while an arm works it. `cases`
 * are relative to the pallet's centre, so any arm can take them into its
 * own frame. `version` goes up with every change to the queue.
 */
type Target = {
  id: string;
  at: Child;
  to: Hex;
  queue: string[];
  cases: Case[];
  /** How many cases it was set up with: the count it was added or edited to, which unloading doesn't change. */
  count: number;
  /** The slot whose pile it carries, set only when that isn't the slot it stands on: a moved pallet keeps its cases (D155). */
  seed?: string;
  version: number;
  /** The arm working it, if one has picked it up. */
  claimed: string | null;
  /** Taken off while an arm worked it: nothing more is queued, and it goes once the arm puts it back. */
  leaving: boolean;
};

/**
 * The board every arm reads: the pallets and their plans. The hub writes
 * it; the arms pick from it and put back what they leave.
 */
type Board = {
  targets: () => Target[];
  claim: (id: string, arm: string) => Target | null;
  release: (id: string, cases: Case[], queue: string[]) => void;
};

export type { Board, Target };
