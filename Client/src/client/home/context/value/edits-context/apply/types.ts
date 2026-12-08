import type { Reason as Refused } from 'arm/grid/refused';
import type { Inbound, Outbound, Target } from 'arm/hub';
import type { Box } from 'arm/protocol';

type Layouts = Extract<Outbound, { type: 'layouts' }>;

// The floor as the hub last answered it.
type Answered = Pick<Layouts, 'lines' | 'stations' | 'structure'> & {
  targets: Target[];
  obstacles: Box[];
};

// Besides the hub's own reasons: a pile's cases have started moving, no cell near the point takes an arm or a belt, no slot is free for a pallet, a belt meets a station that works one already or stands at its end (D100, D101), or no arm already on the floor loads it (D117).
type Reason =
  | Refused
  | 'end_shared'
  | 'moving'
  | 'no_cell'
  | 'no_slot'
  | 'passes_station'
  | 'unworked';

// A change is refused, or sent as a message; once the hub answers, the message stands for the change it took.
type Applied = { reason: Reason } | { message: Inbound };

export type { Answered, Applied, Reason };
