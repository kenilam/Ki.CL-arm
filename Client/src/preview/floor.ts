import { centre } from 'arm/grid/hex';
import * as lines from 'arm/hub/lines';
import { bounds } from 'arm/hub/room';
import { layoutOf } from 'arm/hub/stations';

import { floor, ONE_PALLET } from 'arm/presets';
import { fit } from 'arm/scene';

// One pallet, laid out as the hub lays a floor, once, and never run.
const FLOOR = floor({ preset: ONE_PALLET });
const LINES = lines.floor(FLOOR);
const STATIONS = FLOOR.cells.map(({ arm, hex }) => {
  return {
    arm,
    hex,
    layout: layoutOf(
      {
        cells: FLOOR.cells,
        floor: LINES,
        leaving: { cells: new Set(), lines: new Set() },
      },
      hex
    ),
  };
});
const BOUNDS = bounds({
  lines: LINES,
  obstacles: ONE_PALLET.obstacles,
  stations: STATIONS,
});
const POINTS = fit.pointsOf({ lines: LINES, stations: STATIONS });
const CENTRE = STATIONS.map(({ hex }) => {
  return centre(hex);
}).reduce(
  (sum, at) => {
    return {
      x: sum.x + at.x / STATIONS.length,
      z: sum.z + at.z / STATIONS.length,
    };
  },
  { x: 0, z: 0 }
);

export { BOUNDS, CENTRE, FLOOR, LINES, POINTS, STATIONS };
