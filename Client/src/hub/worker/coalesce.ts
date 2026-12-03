import type { Inbound, Session } from './types';

/** Keeps only the newest obstacles until the next wake; a move among them still counts as one. */
const coalesce = (
  session: Session,
  { boxes, moved }: Extract<Inbound, { type: 'block' }>
) => {
  session.blocks = { boxes, moved: moved || !!session.blocks?.moved };
};

export { coalesce };
