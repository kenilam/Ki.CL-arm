import type { Hex } from 'arm/grid/hex';
import type { Line as Geometry } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';

/** Notes a line as stopped when an obstacle lands on its belt, and as running again once it's clear. */
const report = (
  hub: Hub,
  found: Geometry,
  hex: Hex,
  was: string[],
  now: string[]
) => {
  if (now.length && !was.length) {
    hub.events.push({
      hex,
      arm: 'hub',
      event: {
        type: 'note',
        level: 'warning',
        text: `line ${found.id} stopped`,
        detail: `${now.join(', ')} on the belt`,
      },
    });
  } else if (!now.length && was.length) {
    hub.events.push({
      hex,
      arm: 'hub',
      event: {
        type: 'note',
        level: 'info',
        text: `line ${found.id} running again`,
        detail: 'the belt is clear',
      },
    });
  }
};

export { report };
