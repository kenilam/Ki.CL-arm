import type { Session } from './types';

/** The bridge came back after going away: whatever is behind it now may know nothing, so every station greets its arm again. */
const greet = (session: Session) => {
  return session.hub?.stations.forEach(({ id }) => {
    return session.hub?.wake(id);
  });
};

export { greet };
