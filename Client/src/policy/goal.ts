import type { Point } from 'arm/protocol';

/** What the arm works toward (D268): the case it goes to take, the case it carries, or rest, with `spot`, the case as the station's picture will hold it once set down, level: its centre, its sizes along the arm's axes and its turn about the vertical (D292), and `known`, the obstacles that stood in the cell when the station gave it, which its sensors may see (D275). */
type Goal = {
  stage: 'case' | 'carrying' | 'rest';
  case: string | null;
  spot: { at: Point; size: [number, number, number]; yaw: number } | null;
  known: string[];
};

export type { Goal };
