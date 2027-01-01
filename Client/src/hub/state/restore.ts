import * as targets from 'arm/hub/targets';
import type { Station } from 'arm/station';

import type { Hub, Saved } from './hub';

/** The hub `save` gave, made again with each station started by `connect` from what it saved (D190). */
const restore = ({
  saved: { stations: kept, told, shown, ...rest },
  connect,
}: {
  saved: Saved;
  connect: Hub['connect'];
}): Hub => {
  const stations = new Map<string, Station>(
    [...kept].map(([key, saved]) => {
      const { id, hex, layout } = saved.picture;

      return [key, connect({ id, hex, layout, policy: rest.policy, saved })];
    })
  );
  const stamps = (stamped: Map<string, string>) => {
    const by = new WeakMap<Station, string>();

    stamped.forEach((stamp, key) => {
      const station = stations.get(key);

      if (station) {
        by.set(station, stamp);
      }
    });

    return by;
  };

  return {
    ...rest,
    connect,
    stations,
    told: stamps(told),
    shown: stamps(shown),
    grid: null,
    board: targets.board(rest.targets),
  };
};

export { restore };
