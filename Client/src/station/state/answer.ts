import { say } from './say';
import type { Station } from './station';

/** The arm answers a P0 itself (D176): its badge shows a warning, worded by `key`, until the slow first move after it is done; a `repeat` words it without a log line (D188). */
const answer = (
  station: Station,
  {
    key,
    values,
    repeat = false,
  }: Pick<NonNullable<Station['answering']>, 'key' | 'values'> & {
    repeat?: boolean;
  }
) => {
  station.answering = { key, values, slowed: null };
  say(station, { type: 'answer' });
  say(station, { type: 'note', key, level: 'warning', values, repeat });
};

export { answer };
