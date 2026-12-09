import { useCallback } from 'react';

import type { Room } from 'arm/hub/room';

import type { useBoardContext } from './board-context';
import type { useCellsContext } from './cells-context';
import type { useLayoutContext } from './layout-context';
import type { useObstaclesContext } from './obstacles-context';
import type { usePalletsContext } from './pallets-context';
import type { useTelemetryContext } from './telemetry-context';

// Read when asked, since the cells and joints change every frame; the function keeps its identity until what's on the floor changes, so what's worked out from it isn't redone on every render.
const useRoom = ({
  bounds,
  cells,
  outbound,
  lines,
  obstacles,
  stations,
  targets,
  telemetry,
}: Pick<ReturnType<typeof useCellsContext>, 'cells'> &
  Pick<ReturnType<typeof usePalletsContext>, 'outbound'> &
  Pick<ReturnType<typeof useLayoutContext>, 'bounds' | 'lines' | 'stations'> &
  Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'> &
  Pick<ReturnType<typeof useBoardContext>, 'targets'> &
  Pick<ReturnType<typeof useTelemetryContext>, 'telemetry'>) => {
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
      obstacles,
      bounds,
    };
  }, [bounds, cells, lines, obstacles, outbound, stations, targets, telemetry]);

  return { room };
};

export { useRoom };
