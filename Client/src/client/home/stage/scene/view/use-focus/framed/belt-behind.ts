import * as hex from 'arm/grid/hex';

import type { useHomeContext } from 'arm/client/home/context';

type Floor = Pick<ReturnType<typeof useHomeContext>, 'lines' | 'stations'>;

// For the arm in the cell at `at`, the way to look so its belt is behind it: from the cell's middle to the nearest point of the nearest belt it works, or nothing when it works none (D129).
const beltBehind = ({ lines, stations }: Floor, at: hex.Hex) => {
  const from = hex.centre(at);
  const worked = stations
    .find((one) => {
      return hex.index(one.hex) === hex.index(at);
    })
    ?.layout.belts.map(({ id }) => {
      return id;
    });
  const nearest = lines
    .filter(({ id }) => {
      return worked?.includes(id);
    })
    .map(({ end, heading, origin, start }) => {
      const way = { x: Math.cos(heading), z: Math.sin(heading) };
      const along = Math.min(
        Math.max(
          (from.x - origin.x) * way.x + (from.z - origin.z) * way.z,
          start
        ),
        end
      );

      return { x: origin.x + along * way.x, z: origin.z + along * way.z };
    })
    .sort((a, b) => {
      return (
        Math.hypot(a.x - from.x, a.z - from.z) -
        Math.hypot(b.x - from.x, b.z - from.z)
      );
    })[0];

  return nearest ? { from, to: nearest } : null;
};

export { beltBehind };
