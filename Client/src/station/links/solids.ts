import type { Solids } from 'arm/protocol';
import * as physics from 'arm/physics';
import { restart, scratch, trial, type Station } from 'arm/station/state';

/**
 * Tells the arm's world what stands round it and the cases the station has,
 * in the cell, in the grip and landing on a belt, when that has changed
 * since it was last told, and builds the planner's two worlds to match. The
 * world the planner tries poses in also has the cases other worlds hold that
 * stand still, each as the level box round it; a rider or a case in a grip
 * moves every tick, so it would start every plan over (D178).
 */
const solids = (station: Station) => {
  const next: Solids = {
    ...station.solids,
    cases: [
      ...Object.values(station.cases),
      ...(station.holding ? [station.holding] : []),
      ...[...station.landing.values()].map(({ rider }) => {
        return rider.own;
      }),
    ].map(({ id, mass, at, size: [x, y, z], yaw, propped }) => {
      return {
        id,
        mass,
        min: { x: at.x - x / 2, y: at.y - y / 2, z: at.z - z / 2 },
        max: { x: at.x + x / 2, y: at.y + y / 2, z: at.z + z / 2 },
        yaw,
        propped,
      };
    }),
  };
  const fixed = station.others
    .filter(({ resting }) => {
      return resting;
    })
    .map(physics.level);
  const stamp = JSON.stringify(next);
  const steady = JSON.stringify(fixed);

  if (stamp === station.told && steady === station.steady) {
    return;
  }

  // An obstacle moved or turned is moved by hand in every world, so a drag builds none (D184).
  if (stamp !== station.told) {
    station.told = stamp;
    station.link.solids(next);

    if (!physics.shift({ world: station.trial, solids: next })) {
      station.trial = trial({ solids: next, from: station.trial });
    }
  }

  if (
    steady !== station.steady ||
    !physics.shift({ world: station.scratch, solids: next })
  ) {
    station.scratch = scratch({ solids: next, fixed, from: station.scratch });
  }

  station.steady = steady;
  // A plan being worked out was tried in the worlds just replaced.
  restart(station);
};

export { solids };
