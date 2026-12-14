import type { Hub } from 'arm/hub/hub';

import { copy } from './copy';
import { learn } from './learn';
import { report } from './report';
import { rides } from './rides';
import { stamp } from './stamp';
import { walkers } from './walkers';
import type { Outbound, Session } from './types';

/**
 * Tells the page what changed on the floor since it was last told: whether
 * it plays, the stations' events, the board, the layouts after an edit, what rides each
 * line, the loose cases the hub holds, the walkers where they are, the obstacles, and once a second how hard the floor works (D186), from which the cap is learned (D187), with a copy of a floor on the runner (D202). A station's layout is its picture's, so the
 * layouts wait for every station to answer the changes sent it.
 */
const tell = (session: Session, hub: Hub) => {
  const out: Outbound[] = hub.drain().map((tagged) => {
    return tagged.arm === null
      ? { type: 'note', event: tagged.event }
      : { type: 'event', ...tagged };
  });
  const targets = hub.board.targets();
  const next = stamp(targets);

  if (hub.playing() !== session.playing) {
    session.playing = hub.playing();
    out.push({ type: 'playing', on: session.playing });
  }

  if (next !== session.shown) {
    session.shown = next;
    out.push({ type: 'board', targets });
  }

  if (
    (hub.laid() !== session.laid || session.edit !== session.answered) &&
    [...hub.stations.values()].every(({ answered }) => {
      return answered;
    })
  ) {
    session.laid = hub.laid();
    session.answered = session.edit;
    out.push({ type: 'layouts', edit: session.edit, ...hub.layouts() });
  }

  rides(session, hub, out);

  const loose = [...hub.loose.values()].map(({ own }) => {
    return own;
  });
  const told = JSON.stringify(loose);

  if (told !== session.loose) {
    session.loose = told;
    out.push({ type: 'loose', cases: loose });
  }

  walkers(session, hub, out);

  const boxes = hub.obstacles();

  if (boxes !== session.drawn) {
    session.drawn = boxes;
    out.push({ type: 'obstacles', list: session.list, boxes });
  }

  const stats = report(session, hub);

  if (stats) {
    learn({ learning: session.learning, hub, stats });
    out.push(stats);
  }

  if (out.length) {
    session.post(out);
  }

  if (stats && session.copies) {
    copy(session, hub);
  }
};

export { tell };
