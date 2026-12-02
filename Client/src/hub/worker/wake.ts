import { rides } from './rides';
import { stamp } from './stamp';
import type { Outbound, Session } from './types';

/** The hub's own clock: each wake runs the stations for the time gone by. */
const wake = (session: Session) => {
  const { hub } = session;

  if (!hub) {
    return;
  }

  const now = performance.now();

  hub.tick((now - session.last) / 1000);
  session.last = now;

  const out: Outbound[] = hub.drain().map(({ arm, event, hex }) => {
    return { type: 'event', arm, event, hex };
  });
  const targets = hub.board.targets();
  const next = stamp(targets);

  if (next !== session.shown) {
    session.shown = next;
    out.push({ type: 'board', targets });
  }

  rides(session, hub, out);

  if (out.length) {
    session.post(out);
  }
};

export { wake };
