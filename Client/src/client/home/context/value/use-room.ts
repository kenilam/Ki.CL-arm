import { useCallback } from 'react';

import type { Room } from 'arm/hub/room';

import type { useBoard } from './use-board';
import type { useCells } from './use-cells';
import type { useLayout } from './use-layout';
import type { useObstacles } from './use-obstacles';
import type { usePallets } from './use-pallets';
import type { useTelemetry } from './use-telemetry';
import type { useWalkers } from './use-walkers';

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
}: Pick<ReturnType<typeof useCells>, 'cells'> &
  Pick<ReturnType<typeof usePallets>, 'outbound'> &
  Pick<ReturnType<typeof useLayout>, 'bounds' | 'lines' | 'stations'> &
  Pick<ReturnType<typeof useObstacles>, 'obstacles'> &
  Pick<ReturnType<typeof useBoard>, 'targets'> &
  Pick<ReturnType<typeof useTelemetry>, 'telemetry'> &
  Pick<ReturnType<typeof useWalkers>, 'standing'>) => {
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
