import type { Room } from 'arm/hub/room';

import { useFloorContext } from 'arm/client/home/context';

// The floor as the page knows it, read when asked, since the cells change every frame.
const useRoom = () => {
  const { cells, extras, lines, obstacles, stations, targets, telemetry } =
    useFloorContext();

  return (): Room => {
    return {
      stations: stations.map(({ arm, hex, layout }) => {
        return {
          hex,
          layout,
          cases: cells.current.get(arm)?.cases ?? [],
          outbound: extras[arm] ?? [],
          joints: telemetry.current.get(arm)?.joints ?? null,
        };
      }),
      lines,
      targets,
      obstacles,
    };
  };
};

export { useRoom };
