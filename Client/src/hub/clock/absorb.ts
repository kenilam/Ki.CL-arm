import { type Hex, parse } from 'arm/grid/hex';
import type { Hub } from 'arm/hub/state';
import * as targets from 'arm/hub/targets';
import type { Event, Station } from 'arm/station';

import { land } from './land';

type Events = { [K in Event['type']]: Extract<Event, { type: K }> };

type Handlers = {
  [K in keyof Events]?: (
    hub: Hub,
    from: { one: Station; hex: Hex },
    event: Events[K]
  ) => void;
};

/** What the hub does with what a station says: the rest it only passes on. */
const HANDLERS: Handlers = {
  alarm: (hub, { one }) => {
    hub.alarms.add(one.id);
  },
  calm: (hub, { one }) => {
    hub.alarms.delete(one.id);
  },
  claim: (hub, { one }, { target }) => {
    hub.board.claim(target, one.id);
  },
  release: (hub, _from, { target, cases, queue }) => {
    hub.board.release(target, cases, queue);
  },
  placed: (hub, { hex }, { rider }) => {
    land(hub, hex, rider);
    targets.forget(hub, rider.id);
  },
  received: (hub, _from, { rider }) => {
    hub.riders.forEach((riding, line) => {
      hub.riders.set(
        line,
        riding.filter(({ id }) => {
          return id !== rider;
        })
      );
    });
  },
};

const handle = <K extends keyof Events>(
  hub: Hub,
  from: { one: Station; hex: Hex },
  event: Events[K] & { type: K }
) => {
  HANDLERS[event.type]?.(hub, from, event);
};

/** Takes what a station said this tick, and passes it all on, tagged. */
const absorb = (hub: Hub, one: Station, key: string) => {
  const hex = parse(key);

  for (const event of one.drain()) {
    handle(hub, { one, hex }, event);
    hub.events.push({ hex, arm: one.id, event });
  }
};

export { absorb };
