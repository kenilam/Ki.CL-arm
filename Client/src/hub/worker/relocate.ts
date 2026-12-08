import type { Inbound, Session } from './types';

const relocate = (
  session: Session,
  { edit, ...change }: Extract<Inbound, { type: 'relocate' }>
) => {
  const reason = session.hub?.relocate(change);

  if (reason) {
    session.post([{ type: 'refused', edit, reason }]);

    return;
  }

  session.edit = edit;
};

export { relocate };
