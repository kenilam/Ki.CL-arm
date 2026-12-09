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

  if (session.blocks) {
    hub.block(session.blocks.boxes, session.blocks.moved);
    session.blocks = null;
  }

  hub.tick((now - session.last) / 1000);
  session.last = now;

  const out: Outbound[] = hub.drain().map((tagged) => {
    return tagged.arm === null
      ? { type: 'note', event: tagged.event }
      : { type: 'event', ...tagged };
  });
  const targets = hub.board.targets();
  const next = stamp(targets);

  if (next !== session.shown) {
    session.shown = next;
    out.push({ type: 'board', targets });
  }

  if (hub.laid() !== session.laid || session.edit !== session.answered) {
    session.laid = hub.laid();
    session.answered = session.edit;
    out.push({ type: 'layouts', edit: session.edit, ...hub.layouts() });
  }

  rides(session, hub, out);

  const boxes = hub.obstacles();

  if (boxes !== session.drawn) {
    session.drawn = boxes;
    out.push({ type: 'obstacles', list: session.list, boxes });
  }

  if (out.length) {
    session.post(out);
  }
};

export { wake };
