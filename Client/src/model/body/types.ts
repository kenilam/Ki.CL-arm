import type { Point } from 'arm/protocol';

/** The case on the pad, as collision needs it: size, and turn and offset from the pad. */
type Carried = { size: [number, number, number]; yaw: number; offset: Point };

export type { Carried };
