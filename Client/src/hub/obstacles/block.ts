import type { Box } from 'arm/protocol';
import { parse } from 'arm/grid/hex';
import * as lines from 'arm/hub/lines';
import * as scene from 'arm/hub/scene';
import type { Hub } from 'arm/hub/state';

import { report } from './report';

/**
 * The obstacles on the floor as they stand now; `moved` when the operator
 * moved one. Every station hears of them, and a line with one on its belt
 * is noted as stopped, or as running again once it's clear.
 */
const block = (hub: Hub, boxes: Box[], moved: boolean) => {
  const ids = (found: Hub['floor'][number]) => {
    return lines.blocking(hub, found).map(({ id }) => {
      return id;
    });
  };
  const before = new Map(
    hub.floor.map((found) => {
      return [found.id, ids(found)];
    })
  );

  hub.blocks = boxes;
  hub.stations.forEach((one, key) => {
    // The sensors meet every box; the station is told of them and works out which it knows.
    hub.feed(one.id, scene.shifted(hub, parse(key)));
    one.obstacles(scene.shifted(hub, parse(key)), moved);
  });

  hub.floor.forEach((found, order) => {
    report(
      hub,
      found,
      hub.lines[order].cells[0],
      before.get(found.id) ?? [],
      ids(found)
    );
  });
};

export { block };
