import type { Box, Joints } from 'arm/protocol';
import type { Hex } from 'arm/grid/hex';
import type { Layout, Line, Vector } from 'arm/grid/layout';
import type { Target } from 'arm/hub/board';
import type { Case } from 'arm/station/spec';

/**
 * What stands on the floor, as both the hub and the page know it: each
 * station's arm and cell with the cases and own pallets in its frame, the
 * lines, the pallets on the board and the obstacles.
 */
type Room = {
  stations: {
    arm: string;
    hex: Hex;
    layout: Layout;
    cases: Case[];
    outbound: Vector[];
    /** The arm's joints as last known, or null before it has said. */
    joints: Joints | null;
  }[];
  lines: Line[];
  targets: Pick<Target, 'at' | 'cases' | 'id'>[];
  obstacles: Box[];
  bounds: Bounds;
};

type Bounds = {
  min: { x: number; z: number };
  max: { x: number; z: number };
};

export type { Bounds, Room };
