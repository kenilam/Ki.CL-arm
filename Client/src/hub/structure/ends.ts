import { index } from 'arm/grid/hex';
import type { Line as Geometry } from 'arm/grid/layout';
import * as lines from 'arm/hub/lines';
import type { Hub } from 'arm/hub/state';

const ends = (hub: Hub, proposed: Hub) => {
  const ending = (on: Hub, found: Geometry) => {
    return lines
      .last(on, found)
      .map(({ hex }) => {
        return index(hex);
      })
      .sort()
      .join(' ');
  };

  for (const found of proposed.floor) {
    const leaving = lines.last(proposed, found).find(({ hex }) => {
      return proposed.leaving.cells.has(index(hex));
    });
    const was = hub.floor.find(({ id }) => {
      return id === found.id;
    });

    if (leaving) {
      return `arm ${leaving.arm} takes cases off belt ${found.id}`;
    }

    if (was && ending(hub, was) !== ending(proposed, found)) {
      return `the end of belt ${found.id} is fixed`;
    }
  }

  return null;
};

export { ends };
