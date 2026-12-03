import { useCallback } from 'react';

import type { Room } from 'arm/hub/room';

import { useFloorContext } from 'arm/client/home/context';

// The floor as the page knows it, read when asked, since the cells and joints change every frame. The function keeps its identity until what's on the floor changes, so what's worked out from it isn't redone on every render.
const useRoom = () => {
  const { cells, extras, lines, obstacles, stations, targets, telemetry } =
    useFloorContext();

  return useCallback((): Room => {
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
  }, [cells, extras, lines, obstacles, stations, targets, telemetry]);
};

export { useRoom };
