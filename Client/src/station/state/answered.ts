import { say } from './say';
import type { Station } from './station';

/** The arm is back at full speed after its P0, and its badge's warning goes (D176). */
const answered = (station: Station) => {
  if (!station.answering) {
    return;
  }

  station.answering = null;
  say(station, { type: 'answered' });
};

export { answered };
