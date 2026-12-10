import { TICK } from 'arm/controller/constants';

import { FRAME } from './constants';
import { rides } from './rides';
import { stamp } from './stamp';
import type { Outbound, Session } from './types';

/**
 * The hub's own clock: each wake runs the floor and every arm's world for
 * the whole steps of time gone by, a frame at most. It waits while any arm
 * is still answering the last tick, so the slowest world sets the pace and
 * the floor runs in slow motion rather than falling apart (D173).
 */
const wake = (session: Session) => {
  const { hub } = session;

  if (!hub || session.ticking) {
    return;
  }

  const now = performance.now();
  const owed = Math.min(session.owed + (now - session.last) / 1000, FRAME);
  const steps = Math.floor(owed / TICK);

  if (session.blocks) {
    hub.block(session.blocks.boxes, session.blocks.moved);
    session.blocks = null;
  }

  session.owed = owed - steps * TICK;
  session.last = now;
  session.ticking = true;
  hub.tick(steps).then(() => {
    session.ticking = false;
  });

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
