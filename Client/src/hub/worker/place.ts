import type { Inbound, Session } from './types';

const place = (
  session: Session,
  { edit, target }: Extract<Inbound, { type: 'place' }>
) => {
  const reason = session.hub?.place(target);

  if (reason) {
    session.post([{ type: 'refused', edit, reason }]);

    return;
  }

  session.edit = edit;
};

export { place };
