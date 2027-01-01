// Protocol
import type { Placement, Telemetry } from 'arm/protocol';

// Grid
import type { Hex } from 'arm/grid/hex';
import type { Vector } from 'arm/grid/layout';

// Spec
import type { Case } from './spec';

type Level = 'confirm' | 'error' | 'info' | 'warning';

// The page translates each under `log_*` and names what the values hold by id (D135).
type Key =
  | 'arrived'
  | 'back_up'
  | 'belt_running'
  | 'belt_stopped'
  | 'claimed'
  | 'contact'
  | 'dropped'
  | 'found_way'
  | 'full'
  | 'gave_up'
  | 'held'
  | 'late'
  | 'leaving'
  | 'lost'
  | 'meeting'
  | 'missed'
  | 'new_pallet'
  | 'no_belt'
  | `no_path${'' | '_across'}`
  | `no_room_${'belt' | 'buffer' | 'receival'}`
  | 'not_planned'
  | 'picked'
  | 'propped'
  | 'queued'
  | 'received'
  | 'rejected'
  | 'released'
  | 'resumed'
  | 'retry'
  | 'returned'
  | 'set_down_belt'
  | 'set_down_buffer'
  | 'slot_blocked'
  | 'stalled'
  | 'standby'
  | 'stopped'
  | 'stuck'
  | 'takeover'
  | 'under_belt'
  | 'unknown'
  | 'unreachable'
  | 'unreached'
  | 'unrouted'
  | 'waits'
  | 'walker'
  | 'walled';

type Values = {
  case?: string;
  pallet?: string;
  /** One of the arm's own pallets by its place in the order they were set down, from 1: the page knows them only by place, and none is taken away until the floor is built again. */
  receival?: number;
  obstacles?: string[];
  count?: number;
};

/** A case riding a belt: which one, how far along it from this arm, how far right of its middle, its heading, and the cell it's bound for. */
type Rider = {
  id: string;
  own: Case;
  belt: string;
  distance: number;
  lateral: number;
  yaw: number;
  to: Hex | null;
};

/** A case another world or the hub holds, within this arm's reach, and whether it stands still: a rider or a case in a grip never does (D178). */
type Other = Placement & { resting: boolean };

/**
 * What the station tells whoever watches it: notes for a log, each a key
 * and the ids it names; what to
 * light, and the cell as it stands whenever a case moves. Telemetry passes
 * straight through from the arm. `placed` is a case set on a belt, for the
 * hub to carry along it, and `received` one the arm has taken off a belt,
 * for the hub to take off it. `loose` is a case knocked off its pallet that
 * the arm keeps, for the hub to forget from that pallet, and `hand` one
 * that came to rest in another cell, in the floor's frame, for the hub to
 * hand to that cell's arm with where it's bound (D178). `claim` and `release` are a pallet this arm
 * has taken up and put back, with what is left on it, for the hub's board; `pallet` is one of the cell's own set down on a
 * slot, for the cases that arrive here; `idle` says the arm has nothing
 * to do, or has again. `answer` and `answered` bound the time the arm
 * answers a P0 itself, from its stop until the slow first move after it is
 * done, worded by the note after `answer` (D176). A note `repeat` words a
 * state the log has said already, as a wait for a walker it has named
 * (D188), and writes no line.
 */
type Event =
  | { type: 'note'; key: Key; level: Level; values?: Values; repeat?: boolean }
  | { type: 'refuse'; target: string; across: string[] }
  | { type: 'unpark'; target: string }
  | { type: 'alarm' }
  | { type: 'calm' }
  | { type: 'answer' }
  | { type: 'answered' }
  | { type: 'telemetry'; report: Telemetry }
  | {
      type: 'cell';
      cases: Case[];
      holding: Case | null;
      riders: Rider[];
      /** The cases set aside on the buffer, and its own queue (D132). */
      aside: string[];
      buffered: string[];
    }
  | { type: 'placed'; rider: Rider }
  | { type: 'loose'; target: string }
  | { type: 'hand'; own: Case; to: Hex | null }
  | { type: 'received'; rider: string }
  | { type: 'claim'; target: string }
  | { type: 'release'; target: string; cases: Case[]; queue: string[] }
  | { type: 'pallet'; at: Vector }
  | { type: 'idle'; idle: boolean };

export type { Event, Key, Level, Other, Rider, Values };
