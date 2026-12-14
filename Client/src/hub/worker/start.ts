import type { Hub } from 'arm/hub/hub';

import { WAKE } from './constants';
import { meter } from './meter';
import type { Session } from './types';
import { wake } from './wake';

/** Runs `hub` as the session's floor from now on, capped as the visit has learned so far (D187), with the page told everything about it again as it wakes. */
const start = (session: Session, hub: Hub) => {
  session.hub?.close();
  session.hub = hub;
  session.learning = { ...session.learning, over: 0, under: 0, trial: 0 };
  hub.cap(session.learning.arms);
  session.last = performance.now();
  session.meter = meter({ since: session.last });
  session.owed = 0;
  session.shown = '';
  session.rode.clear();
  session.loose = '';
  session.walked = '';
  session.blocks = null;
  session.drawn = null;
  session.loop ??= setInterval(() => {
    return wake(session);
  }, WAKE);
  session.laid = hub.laid();
  session.answered = session.edit;
};

export { start };
