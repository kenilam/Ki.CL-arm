import type { Pose } from 'arm/protocol';

/** What the arm works toward (D268): the case it goes to take, the case it carries with `spot`, the pad's pose where it lets that case go, or rest. */
type Goal = {
  stage: 'case' | 'carrying' | 'rest';
  case: string | null;
  spot: Pose | null;
};

export type { Goal };
