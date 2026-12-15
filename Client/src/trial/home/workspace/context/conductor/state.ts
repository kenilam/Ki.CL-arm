import type { Point } from 'arm/trial/home/workspace/context/kinematics';
import type { Solid } from 'arm/trial/home/workspace/context/solid';
import type { Case, World } from 'arm/trial/home/workspace/context/spec';

import type { Event, Holding, Job, Planner, Rider } from './types';

type State = {
  world: World;
  obstacles: Solid[];
  targets: string[];
  job: Job | null;
  holding: Holding | null;
  riders: Map<string, Rider>;
  clearing: Set<string>;
  parked: Map<string, string[]>;
};

type Conductor = {
  state: State;
  planners: { arm: Planner; background: Planner };
  resting: (own: Case) => number;
  outbox: Event[];
  count: number;
  leg: { from: Point; travelled: number } | null;
  // Whether the pad is on a case, so a plan from here rises straight out.
  touching: boolean;
  halted: boolean;
  changed: boolean;
  asked: boolean;
  unsettled: boolean;
  /*
   * Cases put back in the queue for want of room on the buffer, and how many
   * turns in a row went that way; once every case in the queue has, none
   * can go, and they're refused.
   */
  waiting: Set<string>;
  stalled: number;
  // The plans the arm waits for, by the number each was asked with; a newer ask makes an older answer stale.
  pending: {
    next: number | null;
    replan: number | null;
    rest: { token: number; move: number } | null;
  };
};

export type { Conductor, State };
