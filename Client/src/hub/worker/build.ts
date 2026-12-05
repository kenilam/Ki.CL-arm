import type { Box } from 'arm/protocol';
import { connect } from 'arm/controller/link';
import { type Cell, create, type Line } from 'arm/hub/hub';

import type { Session } from './types';
import { wake } from './wake';
import { WAKE } from './constants';
import { wireTo } from './wire-to';

/** A new hub from `cells` and `lines`, its arms in workers here or on the bridge at `link`. */
const build = (
  session: Session,
  cells: Cell[],
  lines: Line[],
  link?: string,
  obstacles?: Box[]
) => {
  session.hub?.close();

  const bridge = link ? wireTo(session, link) : null;
  // Each arm's controller runs in a worker of its own, as its own box would, unless a bridge has them.
  const hub = create({
    cells,
    lines,
    obstacles,
    connect: (arm) => {
      const found = bridge ? bridge.link(arm) : connect(arm);

      session.feeds.set(arm, found.feed);

      return found;
    },
    feed: (arm, boxes, cases, pallets, belts) => {
      return session.feeds.get(arm)?.(boxes, cases, pallets, belts);
    },
  });

  session.hub = hub;
  session.last = performance.now();
  session.shown = '';
  session.rode.clear();
  session.blocks = null;
  session.drawn = null;
  session.loop ??= setInterval(() => {
    return wake(session);
  }, WAKE);
  session.post([
    {
      type: 'layouts',
      stations: [...hub.stations.values()].map(({ hex, id, layout }) => {
        return { arm: id, hex, layout };
      }),
      lines: hub.floor,
      bounds: hub.bounds,
    },
  ]);
};

export { build };
