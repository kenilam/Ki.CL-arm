import type {
  Joints,
  Placement,
  Plan,
  Pose,
  Report,
  Solids,
  State,
} from 'arm/protocol';
import type { Segment } from 'arm/controller/motion';
import type { Drive } from 'arm/controller/servo';
import type { World } from 'arm/physics';

/** Everything one controller box keeps between ticks. Mutated in place: it runs five hundred times a second. */
type Arm = {
  id: string;
  state: State;
  /** Why the arm is held: the operator, its own sensors, something it touched, or a move it couldn't finish (D179). */
  cause: 'command' | 'sensor' | 'contact' | 'stall';
  drive: Drive;
  goal: Joints;
  /** The pad pose last sent to the joints; a move starts from here. */
  setpoint: Pose;
  plan: Plan | null;
  /** A plan that arrived mid-grip, adopted once the grip settles. */
  pending: Plan | null;
  /** The last revision accepted, kept past a stop so a stale plan stays stale. */
  revision: number;
  step: number;
  segment: Segment | null;
  /** How far the pad has swung since it last stood still: a swing runs on into the next at speed (D133). */
  swept: number;
  waited: number;
  /** How long the joints have stood still short of where the move ends, in seconds (D179). */
  stalled: number;
  holding: string | null;
  /** The case the pad last took hold of or let go of, which a plan that starts by rising rises from. */
  handled: string | null;
  /** Gates the hub has opened in the plan under way. */
  opened: Set<string>;
  world: World;
  /** What stands round the arm, as last told, which the world is built from again when it needs more spares. */
  solids: Solids;
  /** The cases other worlds hold that the world shows, and how many it keeps spares for (D178). */
  others: Placement[];
  room: number;
  /** Where the world last said each of its cases stands. */
  said: Map<string, Placement>;
  sight: { distance: number; seen: string[] }[];
  scanned: number;
  clock: number;
  reports: Report[];
};

export type { Arm };
