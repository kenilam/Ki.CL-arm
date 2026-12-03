import type { Joints } from 'arm/protocol';

/** The motors' state: where each joint is, how fast it turns, and the last goal it was given. */
type Drive = { joints: Joints; velocity: Joints; goal: Joints | null };

export type { Drive };
