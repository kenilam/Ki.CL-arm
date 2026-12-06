import type { Inbound, Session } from './types';

const structure = (
  session: Session,
  { cells, edit, lines }: Extract<Inbound, { type: 'structure' }>
) => {
  const detail = session.hub?.structure(cells, lines);

  if (detail) {
    session.post([{ type: 'refused', edit, detail }]);

    return;
  }

  session.edit = edit;
};

export { structure };
