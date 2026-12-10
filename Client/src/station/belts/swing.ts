import * as layout from 'arm/grid/layout';
import * as kinematics from 'arm/model/kinematics';
import { HOVER, TALLEST } from 'arm/station/constants';
import * as motion from 'arm/station/motion';
import * as planner from 'arm/station/planner';
import * as state from 'arm/station/state';
import * as world from 'arm/station/world';

/** Sends the arm over the pick zone of `belt` by the planned way round, clear of the stacks, as any move is. */
const swing = (station: state.Station, belt: layout.Belt) => {
  const { telemetry } = station;

  if (!telemetry) {
    return;
  }

  const point = layout.onBelt(belt, belt.pick);
  // No higher than the arm can hold the pad over that point.
  const y = Math.min(belt.height + HOVER, kinematics.ceiling(point) - 0.05);
  const { pad } = telemetry;
  const others = world.cases(state.world(station)).map((one) => {
    return { id: one.id, ...world.extent(one) };
  });
  const way = motion.transfer(
    kinematics.inside(pad.at),
    { x: point.x, y, z: point.z },
    [pad.facing, 0],
    undefined,
    {
      scratch: station.scratch,
      cases: world.cases(state.world(station)),
      obstacles: state.known(station),
    },
    Math.max(
      0,
      ...others.map(({ max }) => {
        return max.y;
      }),
      belt.height + TALLEST
    ) + state.headroom(station),
    { rise: station.touching, fall: false }
  );

  station.staged = true;

  if ('waypoints' in way) {
    state.send(
      station,
      planner.instructions([
        {
          id: '',
          to: '',
          from: pad.at,
          at: point,
          facing: 0,
          waypoints: way.waypoints,
        },
      ]).steps
    );
    state.note(station, 'meeting', 'info');
  }
};

export { swing };
