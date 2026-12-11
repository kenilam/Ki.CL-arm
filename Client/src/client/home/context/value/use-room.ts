import { useCallback } from 'react';

import type { Room } from 'arm/hub/room';

import type { useBoardContext } from './board-context';
import type { useCellsContext } from './cells-context';
import type { useLayoutContext } from './layout-context';
import type { useObstaclesContext } from './obstacles-context';
import type { usePalletsContext } from './pallets-context';
import type { useTelemetryContext } from './telemetry-context';
import type { useWalkersContext } from './walkers-context';

// Read when asked, since the cells, joints and walkers change every frame; the function keeps its identity until what's on the floor changes, so what's worked out from it isn't redone on every render. A walker stands where it has walked to, as on the hub's floor (D188).
const useRoom = ({
  bounds,
  cells,
  outbound,
  lines,
  obstacles,
  stations,
  targets,
  telemetry,
  standing,
}: Pick<ReturnType<typeof useCellsContext>, 'cells'> &
  Pick<ReturnType<typeof usePalletsContext>, 'outbound'> &
  Pick<ReturnType<typeof useLayoutContext>, 'bounds' | 'lines' | 'stations'> &
  Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'> &
  Pick<ReturnType<typeof useBoardContext>, 'targets'> &
  Pick<ReturnType<typeof useTelemetryContext>, 'telemetry'> &
  Pick<ReturnType<typeof useWalkersContext>, 'standing'>) => {
  const room = useCallback((): Room => {
    return {
      stations: stations.map(({ arm, hex, layout }) => {
        return {
          arm,
          hex,
          layout,
          cases: cells.current.get(arm)?.cases ?? [],
          outbound: outbound[arm] ?? [],
          joints: telemetry.current.get(arm)?.joints ?? null,
        };
      }),
      lines,
      targets,
      obstacles: obstacles.map(standing),
      bounds,
    };
  }, [
    bounds,
    cells,
    lines,
    obstacles,
    outbound,
    stations,
    targets,
    telemetry,
    standing,
  ]);

  return { room };
};

export { useRoom };
