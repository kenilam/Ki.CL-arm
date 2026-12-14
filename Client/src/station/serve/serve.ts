import type { Thread } from './boot';
import { tick } from './tick';
import type { Inbound, Reply } from './types';

type Messages = { [K in Inbound['type']]: Extract<Inbound, { type: K }> };

type Handlers = {
  [K in keyof Messages]: (thread: Thread, data: Messages[K]) => Reply | void;
};

const HANDLERS: Handlers = {
  tick: ({ station }, input) => {
    return { type: 'tick', ...tick(station, input) };
  },
  buffer: ({ station }, { queue }) => {
    station.buffer(queue);
  },
  leave: ({ station }) => {
    station.leave();
  },
  load: ({ station }, { catalogue }) => {
    station.load(catalogue);
  },
  obstacles: ({ station }, { catalogue, moved }) => {
    station.obstacles(catalogue, moved);
  },
  pile: ({ station }, { id, cases }) => {
    station.pile(id, cases);
  },
  relayout: ({ station }, { layout }) => {
    station.relayout(layout);
  },
  relocate: ({ station }, { to }) => {
    station.relocate(to);
  },
  save: ({ station, link }, { worlds }) => {
    return {
      type: 'save',
      saved: { station: station.save({ worlds }), arm: link.save({ worlds }) },
    };
  },
  solids: ({ station }, { solids }) => {
    station.solids(solids);
  },
};

/** What the hub sent, done to the station; a tick and a save are answered. */
const serve = <K extends keyof Messages>(
  thread: Thread,
  data: Messages[K] & { type: K }
) => {
  return HANDLERS[data.type](thread, data);
};

export { serve };
