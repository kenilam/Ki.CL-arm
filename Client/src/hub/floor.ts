// Protocol
import type { Obstacle } from 'arm/protocol';

// Partials
import type { Target } from './board';
import type { Cell, Line } from './hub';

/**
 * A floor, as one configuration: the arms in their cells, the belt lines
 * past them, the pallets to start with, and the
 * obstacles standing on the floor, in its frame. Plain data, so it can
 * come from a file. The hub builds itself from it and is ready to run.
 */
type Floor = {
  cells: Cell[];
  lines: Line[];
  pallets: Omit<Target, 'claimed' | 'leaving' | 'version'>[];
  obstacles?: Obstacle[];
  /** The training run whose policy moves the arms, by its name, or none on a floor that runs on rules (D267, D370). */
  policy?: string | null;
};

export type { Floor };
