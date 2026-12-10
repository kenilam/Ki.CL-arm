import * as layout from 'arm/grid/layout';
import * as physics from 'arm/physics';
import type { Placement } from 'arm/protocol';
import * as state from 'arm/station/state';

/**
 * Hands the hub each case set on a belt that has come to rest there: set
 * down before this tick, and not moved past `SHIFT` in it. It rides on from
 * where the arm's world has it, along the belt, across it and turned, and
 * the arm's world shows it moved by hand from then on (D178).
 */
const land = (station: state.Station, moved: Placement[]) => {
  const rested = [...station.landing.values()].filter(({ rider, since }) => {
    return (
      since < station.clock &&
      !moved.some(({ id }) => {
        return id === rider.id;
      })
    );
  });

  if (!rested.length) {
    return;
  }

  rested.forEach(({ rider }) => {
    const pose = station.said.get(rider.id);
    const belt = station.layout.belts.find((one) => {
      return one.id === rider.belt;
    });

    station.landing.delete(rider.id);
    state.say(station, {
      type: 'placed',
      rider:
        pose && belt
          ? {
              ...rider,
              distance: layout.alongBelt(belt, pose.at),
              lateral: layout.acrossBelt(belt, pose.at),
              yaw: physics.level(pose).yaw ?? rider.yaw,
            }
          : rider,
    });
  });
  state.show(station);
};

export { land };
