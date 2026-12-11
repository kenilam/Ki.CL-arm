import { note } from './note';
import { say } from './say';
import type { Station } from './station';

/** The arm answers a P0 itself (D176): its badge shows a warning, worded by `key`, until the slow first move after it is done. */
const answer = (
  station: Station,
  { key, values }: Pick<NonNullable<Station['answering']>, 'key' | 'values'>
) => {
  station.answering = { key, values, slowed: null };
  say(station, { type: 'answer' });
  note(station, key, 'warning', values);
};

export { answer };
