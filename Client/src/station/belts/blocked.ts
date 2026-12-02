import * as layout from 'arm/grid/layout';
import { ROOM } from 'arm/station/constants';
import type { Station } from 'arm/station/state';

/** The belts with a case standing in their pick zone here, waiting for this arm: the whole line stops for it. */
const blocked = (station: Station) => {
  return station.layout.belts
    .filter((belt) => {
      return belt.end;
    })
    .filter((belt) => {
      const point = layout.onBelt(belt, belt.pick);

      return Object.values(station.cases).some((one) => {
        return Math.hypot(one.at.x - point.x, one.at.z - point.z) < ROOM;
      });
    })
    .map(({ id: belt }) => {
      return belt;
    });
};

export { blocked };
