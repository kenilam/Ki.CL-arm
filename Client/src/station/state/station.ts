import type {
  Box,
  Link,
  Placement,
  Pose,
  Solids,
  Telemetry,
  Walking,
} from 'arm/protocol';
import type * as physics from 'arm/physics';
import type { Hex, Side } from 'arm/grid/hex';
import type { Belt, Layout, Vector } from 'arm/grid/layout';
import type { Event, Key, Other, Rider, Values } from 'arm/station/events';
import type { Case } from 'arm/station/spec';

import type { Job, Order } from './job';

/** A pallet on one of this arm's slots: its slot, the plan version it last read, whether the arm is working it, and the cell it sends cases to. */
type Claim = { side: Side; version: number; working: boolean; to: Hex };

/** Everything the station keeps between ticks. */
type Station = {
  id: string;
  hex: Hex;
  layout: Layout;
  /** The training run whose policy moves the arm, sent goals in place of paths, or null on rules (D267). */
  policy: string | null;
  /** The policy's failed goals in a row on each case, and the cell as it stood at the last (D368). */
  failures: Map<string, { count: number; cell: string }>;
  link: Link;
  /** Stops listening to the link the arm is on. */
  unlisten: () => void;
  /** Every pallet on this arm's slots, by id, worked or not: the station keeps its pile until it leaves the slot (D178). */
  claims: Map<string, Claim>;
  /** Pallets left where they are for want of a belt, so the log says so once. */
  stuck: Set<string>;
  /** Whether the arm has been sent over the pick zone to meet what's coming. */
  staged: boolean;
  /** Whether the arm had nothing to do, as last said. */
  idled: boolean;
  telemetry: Telemetry | null;
  /** What stands round the arm, as the hub last said. */
  solids: Omit<Solids, 'cases'>;
  /** What the arm's world was last told stands round it, with the cases, as a stamp. */
  told: string;
  /** The cases other worlds and the hub hold within reach, as the hub last said, and how many can be in reach at once (D178). */
  others: Other[];
  room: number;
  /** The ones standing still, as last built into the planner's world, as a stamp. */
  steady: string;
  /** The cell in MuJoCo as last told to the arm's world, with the cases other worlds hold standing still, which the planner tries poses in. */
  scratch: physics.World;
  /** The same cell with the arm left out, which the planner tries set-down spots in. */
  trial: physics.World;
  cases: Record<string, Case>;
  /** Every obstacle the cell may hold, whether or not the station knows of it yet. */
  catalogue: Box[];
  /** Obstacles the arm's sensors have found. The overhead camera's are worked out as needed. */
  sensed: Set<string>;
  /** What rides the belts past here, as the hub last said, distances from this arm. */
  riders: Map<string, Rider>;
  /** Cases set on a belt that the arm's world keeps until they come to rest there, each with when it was set down, then hands to the hub (D178). */
  landing: Map<string, { rider: Rider; since: number }>;
  /** Where the arm's world last said each of its cases stands. */
  said: Map<string, Placement>;
  /** A case of the arm's world moved in the last step with nothing carrying it, so no plan moves on till they rest (D176). */
  stirring: boolean;
  /** Cases of the cell knocked loose, which the arm takes to its buffer, each with the cell it's bound for there (D178). */
  loose: Map<string, Hex | null>;
  /** Cases the log has said the arm can't pick or reach, so it says so once each (D178). */
  noted: Set<string>;
  /** The people walking within the arm's reach, as the hub last said (D188). */
  walkers: Walking[];
  /** The walkers the log has said the arm stopped for, each said once until it leaves the arm's reach (D188). */
  met: Set<string>;
  /** Stopped for a walker its sensors saw, until the arm says they've read clear of walkers (D188). */
  yielding: boolean;
  /** The belts past here that are running, as the hub last said. */
  moving: Set<string>;
  /** Orders waiting their turn. */
  queue: Order[];
  /** The cases set aside on the buffer, each with the cell it was bound for then, which it keeps once its pallet is gone (D132). */
  aside: Map<string, Hex>;
  /** The buffer's own queue: the cases set aside that go next, in order. */
  buffered: string[];
  /** Pallets of this cell's own, where cases that arrive here are stacked. */
  outbound: Vector[];
  /** The slots the board has pallets on, claimed or not, so nothing of the cell's own goes there. */
  taken: Set<Side>;
  job: Job | null;
  holding: Case | null;
  /** Whether the pad is on a case, so a plan from here rises straight out. */
  touching: boolean;
  /** Stopped, and why, with the alarm on for every reason but `crowded`: `stopped`, holding a case with nowhere to take it, till the cell changes; `stuck`, a P0 the arm couldn't answer itself, till a change lets it (D176); `full`, no slot left for another pallet, for good; `blocked`, an obstacle on every free slot, till one moves off; and `crowded`, a walker on a free slot, till it clears (D243). */
  halted: 'stopped' | 'stuck' | 'full' | 'blocked' | 'crowded' | null;
  /** Where the pad has been, oldest first, a point every `TRAIL.step`, for a back-off to retrace (D176). */
  trail: Pose[];
  /** The revision of the back-off under way, which ends once the planner takes the arm's pose (D176). */
  backing: number | null;
  /** The next plan's first move runs at `MANUAL`, after a P0 (D176). */
  slow: boolean;
  /** The P0 the arm is answering, as it was noted, from its stop until the slow first move after it is done; `slowed` is that move's plan and step once sent (D176). */
  answering: {
    key: Key;
    values?: Values;
    slowed: { revision: number; step: number } | null;
  } | null;
  /** Whether the floor plays: paused, no time passes, and the station takes changes and plans nothing till play (D181). */
  playing: boolean;
  /** Held by the hub while its own alarm is on (D185) or the visitor holds the floor (D163). */
  paused: boolean;
  leaving: boolean;
  /** Refused cases, each with the obstacles in its way and the belt it was bound for. */
  parked: Map<
    string,
    { across: string[]; belt: Belt | null; of: string | null; to: Hex | null }
  >;
  /** Cases sent back in the queue for want of room, and how many turns in a row went that way. */
  waiting: Set<string>;
  stalled: number;
  /** The last revision sent; every plan goes out as the next one. */
  revision: number;
  /** The arm is to go to rest once it has said where it is. */
  homing: boolean;
  /** Something changed that the job under way should be checked against. */
  dirty: boolean;
  /** The arm refused the last plan: it's planned again from where the arm is. */
  resend: boolean;
  /** When the next plan may go after a refusal, on the station's clock. */
  resendAt: number;
  events: Event[];
  clock: number;
  /** When the operator last moved an obstacle, and whether refused cases have been tried since. */
  moved: number;
  unsettled: boolean;
  /** When the refused cases are next tried again while one waits with nothing to blame, on the station's clock (D245). */
  again: number;
  /**
   * The plan being worked out a few pauses a tick (D177): for the job, the
   * rest of the job under way, or the refused cases tried again. `begin`
   * starts it from the station as it stands, again whenever that changes;
   * `by` is the step that started it, which a station made again from what
   * it saved calls again to plan from where it stood (D190).
   */
  planning: {
    kind: 'job' | 'rest' | 'retry';
    by: 'next' | 'replan' | 'stuck' | 'retry' | 'rethink';
    begin: () => Generator<void, void> | null;
    steps: Generator<void, void>;
  } | null;
};

/** A station as `save` gives it: its planner's two worlds saved too, or left out of a copy (D204), and of the plan it was working out only the step that started it (D190). */
type Saved = Omit<
  Station,
  'link' | 'unlisten' | 'scratch' | 'trial' | 'planning'
> & {
  scratch: physics.Saved | null;
  trial: physics.Saved | null;
  planning: Pick<NonNullable<Station['planning']>, 'by'> | null;
};

export type { Claim, Saved, Station };
