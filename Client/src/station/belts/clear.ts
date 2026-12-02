import * as layout from 'arm/grid/layout';
import { ROOM, TALLEST } from 'arm/station/constants';
import type { Station } from 'arm/station/state';

/**
 * Whether nothing is in this arm's pick zone on `belt`, so a case may ride
 * into it: no case standing there, and no case held low over it while the
 * arm lifts it away. Once the held case is up above what rides the belt,
 * the next one may come on.
 */
const clear = (station: Station, belt: string) => {
  const found = station.layout.belts.find((one) => {
    return one.id === belt && one.end;
  });

  if (!found) {
    return true;
  }

  const point = layout.onBelt(found, found.pick);
  const standing = Object.values(station.cases).some((one) => {
    return Math.hypot(one.at.x - point.x, one.at.z - point.z) < ROOM;
  });
  const pad = station.telemetry?.pad.at;
  const low =
    !!station.holding &&
    !!pad &&
    Math.abs(layout.alongBelt(found, pad) - found.pick) < ROOM &&
    pad.y - station.holding.size[1] < found.height + TALLEST;

  return !standing && !low;
};

export { clear };
