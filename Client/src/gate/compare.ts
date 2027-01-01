import { MARGINS } from './constants';
import type { Counts } from './types';

const sum = (all: Counts[]) => {
  return all.reduce((total, one) => {
    return {
      queued: total.queued + one.queued,
      done: total.done + one.done,
      working: total.working + one.working,
      stops: total.stops + one.stops,
      givenUp: total.givenUp + one.givenUp,
      seconds: total.seconds + one.seconds,
    };
  });
};

/** A floor's four measures (D265): cases done, seconds of work a case, stops an hour and give-ups. */
const measures = ({ done, givenUp, seconds, stops, working }: Counts) => {
  return {
    done,
    pace: done ? working / done : Infinity,
    stops: (stops * 3600) / seconds,
    givenUp,
  };
};

/** The policy's counts against the rules floor's, each summed over a preset's seeds, with each measure's bar and whether it passes (D375). */
const compare = ({ rules, policy }: { rules: Counts[]; policy: Counts[] }) => {
  const [bar, got] = [measures(sum(rules)), measures(sum(policy))];
  const row = (name: keyof typeof MARGINS, least: boolean) => {
    const limit = bar[name] * MARGINS[name];

    return {
      name,
      rules: bar[name],
      policy: got[name],
      limit,
      passes: least ? got[name] >= limit : got[name] <= limit,
    };
  };

  return [
    row('done', true),
    row('pace', false),
    row('stops', false),
    row('givenUp', false),
  ];
};

export { compare };
