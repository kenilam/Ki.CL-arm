import type { Ease, Pose } from 'arm/protocol';

/** A straight pad move under way: how long it is, how far along, and the turn made over it; and how far the swing it is part of went before it and goes on after it, so it eases only where the pad stands still. `speed` caps the pad's. */
type Segment = {
  from: Pose;
  to: Pose;
  ease: Ease;
  speed: number;
  length: number;
  travelled: number;
  turn: number;
  before: number;
  after: number;
};

export type { Segment };
