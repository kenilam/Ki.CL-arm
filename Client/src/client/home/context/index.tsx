import React, {
  createContext,
  useContext,
  type PropsWithChildren,
} from 'react';

import { useAlarmsContext } from './alarms-context';
import { useBoardContext } from './board-context';
import { useCellsContext } from './cells-context';
import { useConsoleContext } from './console-context';
import { useDraftContext } from './draft-context';
import { useLayoutContext } from './layout-context';
import { useObstaclesContext } from './obstacles-context';
import { usePalletsContext } from './pallets-context';
import { usePanelContext } from './panel-context';
import { useRefusalsContext } from './refusals-context';
import { useSelectionContext } from './selection-context';
import { useRidersContext } from './riders-context';
import { useSetupContext } from './setup-context';
import { useTelemetryContext } from './telemetry-context';
import { useViewContext } from './view-context';

type ContextValue = ReturnType<typeof useConsoleContext> &
  ReturnType<typeof useSetupContext> &
  ReturnType<typeof useLayoutContext> &
  ReturnType<typeof useBoardContext> &
  ReturnType<typeof usePalletsContext> &
  ReturnType<typeof useCellsContext> &
  ReturnType<typeof useRidersContext> &
  ReturnType<typeof useTelemetryContext> &
  ReturnType<typeof useAlarmsContext> &
  ReturnType<typeof useObstaclesContext> &
  ReturnType<typeof useRefusalsContext> &
  ReturnType<typeof useSelectionContext> &
  ReturnType<typeof usePanelContext> &
  ReturnType<typeof useViewContext>;

const Context = createContext<ContextValue | null>(null);

const FloorProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const connection = useConsoleContext();
  const setup = useSetupContext(connection);
  const obstacles = useObstaclesContext({ ...connection, ...setup });
  const board = useBoardContext(connection);
  const panel = usePanelContext();
  const value = {
    ...connection,
    ...setup,
    ...useLayoutContext(connection),
    ...board,
    ...usePalletsContext(connection),
    ...useCellsContext(connection),
    ...useRidersContext(connection),
    ...useTelemetryContext(connection),
    ...useAlarmsContext(connection),
    ...obstacles,
    ...useRefusalsContext(connection),
    ...panel,
    ...useSelectionContext({ ...obstacles, ...panel }),
    ...useViewContext(),
  };

  useDraftContext({ ...setup, ...obstacles, ...board });

  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useFloorContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useFloorContext needs the FloorProvider around it.');
  }

  return context;
};

export { FloorProvider, useFloorContext };
export { AXIS_COLORS } from './axes';
export { useAdding, useRoom } from './room';
export {
  DROP_TYPE,
  Geometry,
  SHAPES,
  type Shape,
  type Size,
  shapeOf,
  sized,
} from './shapes';
