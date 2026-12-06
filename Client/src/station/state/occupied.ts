import { SIDES, type Side } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';

import type { Station } from './station';

const occupied = (station: Station) => {
  return SIDES.filter((side: Side) => {
    const [x, , z] = layout.slot(side);

    return (
      station.taken.has(side) ||
      station.layout.pallets.some((one) => {
        return one.side === side;
      }) ||
      station.outbound.some((at) => {
        return layout.on(at, side);
      }) ||
      Object.values(station.cases).some((one) => {
        return Math.abs(one.at.x - x) < 0.75 && Math.abs(one.at.z - z) < 0.75;
      })
    );
  });
};

export { occupied };
