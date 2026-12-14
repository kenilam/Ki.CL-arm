import type { Saved as Kept } from 'arm/station';

import type { Hub, Saved } from './hub';

/**
 * The hub as data, between ticks: what it keeps, with every station as it
 * saves itself, its thread's included, the worlds left out of a copy
 * (D204). The stations answer on their own threads, so `saved` is called
 * once the last has (D190).
 */
const save = ({
  hub: { connect, stations, told, shown, grid, board, ...rest },
  worlds,
  saved,
}: {
  hub: Hub;
  worlds: boolean;
  saved: (hub: Saved) => void;
}) => {
  const kept = new Map<string, Kept>();
  const stamps = (stamped: WeakMap<object, string>) => {
    return new Map(
      [...stations].flatMap(([key, station]) => {
        const stamp = stamped.get(station);

        return stamp === undefined ? [] : [[key, stamp]];
      })
    );
  };
  const whole = {
    ...structuredClone(rest),
    told: stamps(told),
    shown: stamps(shown),
  };
  const done = () => {
    if (kept.size === stations.size) {
      saved({ ...whole, stations: kept });
    }
  };

  done();
  stations.forEach((station, key) => {
    station.save({
      worlds,
      saved: (one) => {
        kept.set(key, one);
        done();
      },
    });
  });
};

export { save };
