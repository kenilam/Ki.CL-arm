import type {
  Joints,
  Placement,
  Plan,
  Pose,
  Report,
  State,
  Walking,
} from 'arm/protocol';
import type { Segment } from 'arm/controller/motion';
import type { Drive } from 'arm/controller/servo';
import type { Carried, Network } from 'arm/policy';
import type * as physics from 'arm/physics';

/** Everything one controller box keeps between ticks. Mutated in place: it runs five hundred times a second. */
type Arm = {
  id: string;
  state: State;
  /** Why the arm is held: the operator, its own sensors, something it touched, a move it couldn't finish (D179), or the floor taken over on this device after a drop (D209). */
  cause: 'command' | 'sensor' | 'contact' | 'stall' | 'missed' | 'takeover';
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
  /** The policy's job under way, kept from its take to its set (D267): what its tick carries, where the joints' targets were as the tick began, and how many of its steps are left; null while rules drive. */
  following: { carried: Carried; from: number[]; left: number } | null;
  /** How far the pad has swung since it last stood still: a swing runs on into the next at speed (D133). */
  swept: number;
  waited: number;
  /** How long the joints have stood still short of where the move ends, in seconds (D179). */
  stalled: number;
  /** What the arm touched as the plan under way began, which it may touch till it parts from it, as a back-off does; touching anything else holds it (D176). */
  parting: Set<number>;
  /** What a protective stop met, said as a hold once the motors' path has braked to rest, so the station answers an arm standing still (D176). */
  stopping: string[] | null;
  holding: string | null;
  /** The case the pad last took hold of or let go of, which a plan that starts by rising rises from. */
  handled: string | null;
  /** Gates the hub has opened in the plan under way. */
  opened: Set<string>;
  world: physics.World;
  /** The cases other worlds hold that the world shows, and how many it keeps spares for (D178). */
  others: Placement[];
  room: number;
  /** The people walking near the arm, as the station last said, which the world stands on its walker bodies (D188). */
  walking: Walking[];
  /** How long the sensors have read clear of walkers since the arm stopped for one, in seconds; null while it isn't waiting for one (D188). */
  yielding: number | null;
  /** Where the world last said each of its cases stands. */
  said: Map<string, Placement>;
  sight: { distance: number; distances: number[]; seen: string[] }[];
  scanned: number;
  clock: number;
  reports: Report[];
  /** The policy's network, or null on a floor that runs on rules. */
  network: Network | null;
};

/** A controller as `save` gives it, its world saved too (D190), or left out of a copy (D204). The network is loaded again by its run's name wherever the floor goes (D370). */
type Saved = Omit<Arm, 'world' | 'network'> & { world: physics.Saved | null };

export type { Arm, Saved };
