import { TICK } from 'arm/physics/constants';

import { FRAME } from './constants';
import { flush } from './flush';
import { measure } from './measure';
import { tell } from './tell';
import type { Session } from './types';

/**
 * The hub's own clock: each wake runs the floor and every arm's world for
 * the whole steps of time gone by, a frame at most. It waits while any arm
 * is still answering the last tick, so the slowest world sets the pace and
 * the floor runs in slow motion rather than falling apart (D173). Once
 * every arm has answered, the page is told what changed, and what the
 * console sent meanwhile is done. Each tick is measured for the page's
 * readout of how hard the floor works (D186).
 */
const wake = (session: Session) => {
  const { hub } = session;

  if (!hub || session.ticking || session.moving) {
    return;
  }

  const now = performance.now();
  const owed = Math.min(session.owed + (now - session.last) / 1000, FRAME);
  const steps = Math.floor(owed / TICK);

  if (session.blocks) {
    hub.block(session.blocks.boxes, session.blocks.moved);
    session.blocks = null;
  }

  const wall = now - session.last;
  const playing = hub.playing();

  session.owed = owed - steps * TICK;
  session.last = now;
  session.ticking = true;
  hub.tick(steps).then(() => {
    session.ticking = false;
    measure(session, {
      took: performance.now() - now,
      wall,
      steps,
      playing,
      stepped: hub.stepped(),
    });
    tell(session, hub);
    flush(session);
  });
};

export { wake };
