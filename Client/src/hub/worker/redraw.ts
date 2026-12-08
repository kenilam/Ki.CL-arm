import type { Inbound, Session } from './types';

const redraw = (
  session: Session,
  { cell, edit, id, line }: Extract<Inbound, { type: 'redraw' }>
) => {
  const reason = session.hub?.redraw(id, line, cell);

  if (reason) {
    session.post([{ type: 'refused', edit, reason }]);

    return;
  }

  session.edit = edit;
};

export { redraw };
