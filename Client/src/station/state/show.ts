import { say } from './say';
import type { Station } from './station';

/** Tells the watchers where every case is now. */
const show = (station: Station) => {
  return say(station, {
    type: 'cell',
    cases: [
      ...Object.values(station.cases),
      ...[...station.landing.values()].map(({ rider }) => {
        return rider.own;
      }),
    ],
    holding: station.holding,
    riders: [...station.riders.values()],
    aside: [...station.aside.keys()],
    buffered: station.buffered,
  });
};

export { show };
