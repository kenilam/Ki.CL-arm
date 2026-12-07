import type { Reason as Refused } from 'arm/grid/refused';
import type { Inbound, Outbound, Target } from 'arm/hub';

type Layouts = Extract<Outbound, { type: 'layouts' }>;

// The floor as the hub last answered it.
type Answered = Pick<Layouts, 'lines' | 'stations' | 'structure'> & {
  targets: Target[];
};

// Besides the hub's own reasons: what a change was about is gone, a pile's cases have started moving, a station has no slot left for a pallet, or a new belt meets a station that works one already (D100, D101).
type Reason =
  | Refused
  | 'end_shared'
  | 'gone'
  | 'loads_belt'
  | 'moving'
  | 'no_slot'
  | 'passes_station';

type Applied = { reason: Reason } | { message: Inbound };

export type { Answered, Applied, Reason };
