import type { Station } from 'arm/station/station';

import { tick } from './tick';
import type { Answer, Inbound } from './types';

type Messages = { [K in Inbound['type']]: Extract<Inbound, { type: K }> };

type Handlers = {
  [K in keyof Messages]: (
    station: Station,
    data: Messages[K]
  ) => Answer | void;
};

const HANDLERS: Handlers = {
  tick,
  buffer: (station, { queue }) => {
    station.buffer(queue);
  },
  leave: (station) => {
    station.leave();
  },
  load: (station, { catalogue }) => {
    station.load(catalogue);
  },
  obstacles: (station, { catalogue, moved }) => {
    station.obstacles(catalogue, moved);
  },
  pile: (station, { id, cases }) => {
    station.pile(id, cases);
  },
  relayout: (station, { layout }) => {
    station.relayout(layout);
  },
  relocate: (station, { to }) => {
    station.relocate(to);
  },
  solids: (station, { solids }) => {
    station.solids(solids);
  },
};

/** What the hub sent, done to the station; a tick is answered. */
const serve = <K extends keyof Messages>(
  station: Station,
  data: Messages[K] & { type: K }
) => {
  return HANDLERS[data.type](station, data);
};

export { serve };
