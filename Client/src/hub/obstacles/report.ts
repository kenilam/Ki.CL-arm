import { index } from 'arm/grid/hex';
import type { Line as Geometry } from 'arm/grid/layout';
import * as lines from 'arm/hub/lines';
import type { Hub } from 'arm/hub/state';

/** Notes a line as stopped when an obstacle lands on its belt, and as running again once it's clear, from the arm at its end, which the page names by its belt (D135). */
const report = (hub: Hub, found: Geometry, was: string[], now: string[]) => {
  const [end] = lines.last(hub, found);
  const station = end ? hub.stations.get(index(end.hex)) : undefined;

  if (!station) {
    return;
  }

  if (now.length && !was.length) {
    hub.events.push({
      hex: station.hex,
      arm: station.id,
      event: {
        type: 'note',
        key: 'belt_stopped',
        level: 'warning',
        values: { obstacles: now },
      },
    });
  } else if (!now.length && was.length) {
    hub.events.push({
      hex: station.hex,
      arm: station.id,
      event: { type: 'note', key: 'belt_running', level: 'confirm' },
    });
  }
};

export { report };
