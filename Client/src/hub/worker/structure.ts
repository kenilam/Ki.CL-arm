import type { Inbound, Session } from './types';

const structure = (
  session: Session,
  { cells, edit, lines }: Extract<Inbound, { type: 'structure' }>
) => {
  const reason = session.hub?.structure(cells, lines);

  if (reason) {
    session.post([{ type: 'refused', edit, reason }]);

    return;
  }

  session.edit = edit;
};

export { structure };
