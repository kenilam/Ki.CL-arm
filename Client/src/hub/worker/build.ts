import type { Obstacle } from 'arm/protocol';
import { connect } from 'arm/station';
import { type Cell, create, type Line } from 'arm/hub/hub';

import type { Session } from './types';
import { meter } from './meter';
import { wake } from './wake';
import { WAKE } from './constants';

/** A new hub from `cells` and `lines`, each arm's station in a worker of its own with its controller and world, capped as the visit has learned so far (D187). */
const build = (
  session: Session,
  cells: Cell[],
  lines: Line[],
  obstacles?: Obstacle[]
) => {
  session.hub?.close();

  const hub = create({ cells, lines, obstacles, connect });

  session.hub = hub;
  session.learning = { ...session.learning, over: 0, under: 0, trial: 0 };
  hub.cap(session.learning.arms);
  session.last = performance.now();
  session.meter = meter({ since: session.last });
  session.owed = 0;
  session.shown = '';
  session.rode.clear();
  session.loose = '';
  session.walked = '';
  session.blocks = null;
  session.drawn = null;
  session.loop ??= setInterval(() => {
    return wake(session);
  }, WAKE);
  session.laid = hub.laid();
  session.answered = session.edit;
  session.post([
    { type: 'built' },
    { type: 'layouts', edit: session.edit, ...hub.layouts() },
  ]);
};

export { build };
