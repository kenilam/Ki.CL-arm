import type { Event } from 'arm/station/events';

import type { Names } from 'arm/client/home/context/value/named';

// A line keeps the names it was written with (D143).
type Line = Omit<Extract<Event, { type: 'note' }>, 'type'> & {
  id: number;
  at: number;
  arm?: string;
  names: Names;
};

// What a run was started from: a preset by its id, with the name it was saved under if it was saved, whether it played as the draft, and the training run whose policy moved its arms, or none on rules (D254).
type From = {
  preset: string;
  name?: string;
  changed: boolean;
  policy?: string;
};

type Run = { id: string; at: number; from: From; lines: Line[] };

export type { From, Line, Run };
