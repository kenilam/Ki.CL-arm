import type { Cell, Line } from 'arm/hub/hub';

import type { Session } from './types';

const structure = (session: Session, cells: Cell[], lines: Line[]) => {
  const detail = session.hub?.structure(cells, lines);

  if (!detail) {
    return;
  }

  session.post([{ type: 'refused', detail }]);
};

export { structure };
