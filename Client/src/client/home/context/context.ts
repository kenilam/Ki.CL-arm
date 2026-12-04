import { createContext } from 'react';

import type { useAlarmsContext } from './alarms-context';
import type { useBoardContext } from './board-context';
import type { useCellsContext } from './cells-context';
import type { useConsoleContext } from './console-context';
import type { useLayoutContext } from './layout-context';
import type { useObstaclesContext } from './obstacles-context';
import type { usePalletsContext } from './pallets-context';
import type { usePanelContext } from './panel-context';
import type { useRefusalsContext } from './refusals-context';
import type { useSelectionContext } from './selection-context';
import type { useRidersContext } from './riders-context';
import type { useSetupContext } from './setup-context';
import type { useTelemetryContext } from './telemetry-context';
import type { useViewContext } from './view-context';

// Made in a module of its own, which a change to the provider never reloads, so every part keeps reading the provider's context through a hot reload.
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

export { Context };
