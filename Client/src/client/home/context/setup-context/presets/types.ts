import type { Child } from 'arm/grid/child';
import type { Hex } from 'arm/grid/hex';
import type { Cell, Line } from 'arm/hub';
import type { Box } from 'arm/protocol';

// A pallet's pile is built from its slot and count, so it isn't stored and comes back the same.
type Preset = {
  id: string;
  stations: Cell[];
  belts: Line[];
  pallets: { at: Child; to: Hex; count: number }[];
  obstacles: Box[];
};

type Saved = Preset & { name: string };

export type { Preset, Saved };
