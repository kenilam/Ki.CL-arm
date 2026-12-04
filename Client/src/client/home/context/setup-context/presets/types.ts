import type { Child } from 'arm/grid/child';
import type { Hex } from 'arm/grid/hex';
import type { Cell, Line } from 'arm/hub';
import type { Box } from 'arm/protocol';

// A floor as the visitor sets it up: each station's arm, the belts past them, each pallet by its slot and how many cases it starts with, and the obstacles. A pallet's pile is built from its slot and count, so the same preset gives the same piles every time.
type Preset = {
  id: string;
  stations: Cell[];
  belts: Line[];
  pallets: { at: Child; to: Hex; count: number }[];
  obstacles: Box[];
};

// One the visitor saved, under the name they gave it.
type Saved = Preset & { name: string };

export type { Preset, Saved };
