import type { Hex, Side } from 'arm/grid/hex';

type Vector = [number, number, number];

/**
 * A belt line on the floor: straight, from `origin` along `heading`, with
 * cases going on from `start` and off at `end`, distances along it. `span`
 * is how far along its last cell lies: arms from there on take cases off.
 */
type Line = {
  id: string;
  origin: { x: number; z: number };
  heading: number;
  start: number;
  span: number;
  end: number;
  height: number;
  width: number;
  speed: number;
};

/**
 * A belt line as one arm sees it: past the arm along `heading`, `lateral`
 * to its right (or left, when negative), the arm's own stretch of it from
 * `zone[0]` to `zone[1]`. Distances along it are from the point nearest
 * the arm, `along` from the line's origin. `drops` are where this arm sets
 * cases down; at the `end` of the line the arm takes them off at `pick`.
 * `downstream` are the cells the line goes on to from here.
 */
type Belt = {
  id: string;
  heading: number;
  lateral: number;
  along: number;
  zone: [number, number];
  drops: number[];
  pick: number;
  height: number;
  width: number;
  speed: number;
  end: boolean;
  downstream: Hex[];
};

/** A pallet on one of the slots, and whose it is. */
type Pallet = { id: string; side: Side; at: Vector };

/**
 * What stands round one arm, in its own frame: the arm's base at the
 * origin. `shared` are the sides facing another arm's cell, whose slots
 * overlap that cell's facing slots: one pallet between the two, and never
 * the buffer or a pallet of the cell's own. An arm that only takes cases
 * off a belt never digs into a stack, so it has no buffer: every slot of
 * its own takes a pallet to stack on.
 */
type Layout = {
  pallets: Pallet[];
  buffer: Vector | null;
  belts: Belt[];
  shared: Side[];
};

export type { Belt, Layout, Line, Pallet, Vector };
