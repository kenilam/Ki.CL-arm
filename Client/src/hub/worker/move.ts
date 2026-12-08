import type { Inbound, Session } from './types';

const move = (
  session: Session,
  { edit, moves }: Extract<Inbound, { type: 'move' }>
) => {
  const reason = session.hub?.move(moves);

  if (reason) {
    session.post([{ type: 'refused', edit, reason }]);

    return;
  }

  session.edit = edit;
};

export { move };
