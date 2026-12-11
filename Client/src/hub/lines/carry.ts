import type { Line as Geometry } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';
import { ROOM } from 'arm/station/constants';

import { blocking } from './blocking';
import { bound } from './bound';
import { ending } from './ending';
import { unload } from './unload';
import { worked } from './worked';

/**
 * Carries a line's riders along for `dt` seconds, as one belt: they all
 * move together, and the belt stops whenever the case at its front can't
 * go on. A rider at a pick zone is taken by the arm there if it's ready;
 * otherwise the front rider runs up to the next zone whose arm is ready,
 * through a busy one that is clear, or stops short of one with something
 * in it, and of the last one.
 */
const carry = (hub: Hub, found: Geometry, dt: number) => {
  const riding = hub.riders.get(found.id)!.sort((a, b) => {
    return b.at - a.at;
  });
  const zones = ending(hub, found);

  // Nothing moves while the visitor holds the floor (D163), while the floor is paused (D181), while the belt's unit waits beyond the cap (D187), or while an obstacle stands on this belt; an arm's alarm stops that arm alone (D185).
  if (
    hub.held ||
    !hub.playing ||
    worked(hub, found).some(({ arm }) => {
      return hub.waiting.has(arm);
    }) ||
    blocking(hub, found).length
  ) {
    hub.running.set(found.id, false);

    return;
  }

  unload(zones, riding);

  // One belt: it stands still while a case waits in any pick zone, or while a rider is held by
  // one; otherwise every case on it moves the same way, keeping its room behind the one ahead.
  // A case that came to rest closer than that, or past where it may go, waits where it is.
  const free =
    zones.every(({ station: one }) => {
      return one.clear(found.id);
    }) &&
    riding.every((rider) => {
      return bound(found, zones, rider) > rider.at + 1e-9;
    });

  hub.running.set(found.id, riding.length > 0 && free);

  if (!free) {
    return;
  }

  const step = found.speed * Math.min(dt, 0.1);

  riding.forEach((rider, order) => {
    const ahead = riding[order - 1];

    rider.at = Math.max(
      rider.at,
      Math.min(
        bound(found, zones, rider),
        ahead ? ahead.at - ROOM : Infinity,
        rider.at + step
      )
    );
  });
};

export { carry };
