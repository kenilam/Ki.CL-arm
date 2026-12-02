import type { Box } from 'arm/protocol';

/** What a move is checked against: obstacles, and the cases on the pallets. */
type Surroundings = { obstacles: Box[]; cases: Box[] };

export type { Surroundings };
