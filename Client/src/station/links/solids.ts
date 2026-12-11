import type { Placement, Solids } from 'arm/protocol';
import * as physics from 'arm/physics';
import { restart, scratch, trial, type Station } from 'arm/station/state';

/**
 * Tells the arm's world what stands round it and the cases the station has,
 * in the cell, in the grip and landing on a belt, when that has changed
 * since it was last told, and the planner's two worlds to match. The world
 * the planner tries poses in also shows the cases other worlds hold that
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
    .map(physics.level)
    .map(({ id, min, max, yaw = 0 }): Placement => {
      return {
        id,
        size: [max.x - min.x, max.y - min.y, max.z - min.z],
        at: {
          x: (min.x + max.x) / 2,
          y: (min.y + max.y) / 2,
          z: (min.z + max.z) / 2,
        },
        quaternion: { x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) },
      };
    });
  const stamp = JSON.stringify(next);
  const steady = JSON.stringify(fixed);

  if (stamp === station.told && steady === station.steady) {
    return;
  }

  // Every world moves an obstacle by hand and parks or wakes a body for a case that goes or comes, and is built again only for anything else (D184); the planner's stand each case at its record.
  if (stamp !== station.told) {
    station.told = stamp;
    station.link.solids(next);

    if (!physics.take({ world: station.trial, solids: next, placed: true })) {
      station.trial = trial({ solids: next, from: station.trial });
    }

    if (!physics.take({ world: station.scratch, solids: next, placed: true })) {
      station.scratch = scratch({
        solids: next,
        spares: station.scratch.spares.length,
        from: station.scratch,
      });
    }
  }

  if (!physics.show({ world: station.scratch, cases: fixed })) {
    station.scratch = scratch({
      solids: next,
      spares: Math.max(2 * station.scratch.spares.length, fixed.length),
      from: station.scratch,
    });
    physics.show({ world: station.scratch, cases: fixed });
  }

  station.steady = steady;
  // A plan being worked out was tried in the worlds just replaced.
  restart(station);
};

export { solids };
