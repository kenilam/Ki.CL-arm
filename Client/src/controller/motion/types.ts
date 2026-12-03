import type { Ease, Pose } from 'arm/protocol';

/** A straight pad move under way: how long it is, how far along, and the turn made over it. */
type Segment = {
  from: Pose;
  to: Pose;
  ease: Ease;
  length: number;
  travelled: number;
  turn: number;
};

export type { Segment };
