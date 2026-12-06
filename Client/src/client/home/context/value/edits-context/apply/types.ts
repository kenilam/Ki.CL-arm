import type { Reason as Refused } from 'arm/grid/refused';
import type { Inbound, Outbound, Target } from 'arm/hub';

type Layouts = Extract<Outbound, { type: 'layouts' }>;

// The floor as the hub last answered it.
type Answered = Pick<Layouts, 'lines' | 'stations' | 'structure'> & {
  targets: Target[];
};

// Besides the hub's own reasons: what a change was about is gone, a pile's cases have started moving, or a station has no slot left for a pallet.
type Reason = Refused | 'gone' | 'moving' | 'no_slot';

type Applied = { reason: Reason } | { message: Inbound };

export type { Answered, Applied, Reason };
