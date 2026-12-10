import type { Solids } from 'arm/protocol';
import type { Station } from 'arm/station/state';

/** Tells the arm's world what stands round it and the cases the station has, in the cell and in the grip, when that has changed since it was last told. */
const solids = (station: Station) => {
  const next: Solids = {
    ...station.solids,
    cases: [
      ...Object.values(station.cases),
      ...(station.holding ? [station.holding] : []),
    ].map(({ id, mass, at, size: [x, y, z], yaw }) => {
      return {
        id,
        mass,
        min: { x: at.x - x / 2, y: at.y - y / 2, z: at.z - z / 2 },
        max: { x: at.x + x / 2, y: at.y + y / 2, z: at.z + z / 2 },
        yaw,
      };
    }),
  };
  const stamp = JSON.stringify(next);

  if (stamp === station.told) {
    return;
  }

  station.told = stamp;
  station.link.solids(next);
};

export { solids };
