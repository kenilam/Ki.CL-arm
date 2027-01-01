import type { Floor } from 'arm/hub/floor';
import { type Cell, create, type Line } from 'arm/hub/hub';

import { start } from './start';
import type { Session } from './types';

/** A new hub from `cells` and `lines`, each arm's station in a worker of its own with its controller and world. */
const build = (
  session: Session,
  cells: Cell[],
  lines: Line[],
  { obstacles, policy }: Pick<Floor, 'obstacles' | 'policy'> = {}
) => {
  const hub = create({
    cells,
    lines,
    obstacles,
    policy,
    connect: session.connect,
  });

  start(session, hub);
  session.post([
    { type: 'built' },
    { type: 'layouts', edit: session.edit, ...hub.layouts() },
  ]);
};

export { build };
