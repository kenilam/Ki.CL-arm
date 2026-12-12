import type { Obstacle } from 'arm/protocol';
import { parse } from 'arm/grid/hex';
import * as lines from 'arm/hub/lines';
import type { Hub } from 'arm/hub/state';
import * as walkers from 'arm/hub/walkers';

import { changed } from './changed';
import { near } from './near';
import { report } from './report';
import { settle } from './settle';
import { shifted } from './shifted';

/**
 * The obstacles on the floor as they stand now; `moved` when the operator
 * moved one. The stations within reach of a change hear of them, and a line with one on its belt
 * is noted as stopped, or as running again once it's clear. Walkers walk
 * from where they were put, so they don't stand among them (D188).
 */
const block = (hub: Hub, boxes: Obstacle[], moved: boolean) => {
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

  const placed = settle(hub, boxes);
  const standing = placed.filter(({ shape }) => {
    return shape !== 'walker';
  });
  const moving = changed(hub.blocks, standing);

  walkers.update(hub, placed);
  hub.placed = placed;
  hub.blocks = standing;
  hub.stations.forEach((one, key) => {
    // Only arms a change can touch check their jobs again (D68): the box's old place or its new one is within their reach.
    if (!near(parse(key), moving)) {
      return;
    }

    one.obstacles(shifted(hub, parse(key)), moved);
  });

  hub.floor.forEach((found) => {
    report(hub, found, before.get(found.id) ?? [], ids(found));
  });
};

export { block };
