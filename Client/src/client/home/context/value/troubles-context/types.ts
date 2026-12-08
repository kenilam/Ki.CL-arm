import type { Event } from 'arm/station/events';

type Trouble = Omit<Extract<Event, { type: 'note' }>, 'type'> & {
  arm: string;
  at: number;
  id: number;
};

type Troubles = { states: Map<string, Trouble>; moments: Trouble[] };

type Events = { [K in Event['type']]: Extract<Event, { type: K }> };

type Handlers = {
  [K in keyof Events]?: (arm: string, event: Events[K]) => void;
};

export type { Events, Handlers, Trouble, Troubles };
