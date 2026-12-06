import type { Inbound, Session } from './types';

const remove = (
  session: Session,
  { edit, id }: Extract<Inbound, { type: 'remove' }>
) => {
  session.hub?.remove(id);
  session.edit = edit;
};

export { remove };
