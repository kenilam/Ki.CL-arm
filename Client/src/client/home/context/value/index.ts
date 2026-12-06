import { useAlarmsContext } from './alarms-context';
import { useBoardContext } from './board-context';
import { useCellsContext } from './cells-context';
import { useConsoleContext } from './console-context';
import { useEditsContext } from './edits-context';
import { useLayoutContext } from './layout-context';
import { useObstaclesContext } from './obstacles-context';
import { usePalletsContext } from './pallets-context';
import { usePanelContext } from './panel-context';
import { useRefusalsContext } from './refusals-context';
import { useRidersContext } from './riders-context';
import { useSelectionContext } from './selection-context';
import { useSetupContext } from './setup-context';
import { useTelemetryContext } from './telemetry-context';
import { useAdd } from './use-add';
import { useChanges } from './use-changes';
import { useNote } from './use-note';
import { useRoom } from './use-room';
import { useSelect } from './use-select';
import { useViewContext } from './view-context';

const useValue = () => {
  const { hub } = useConsoleContext();
  const setup = useSetupContext(hub);
  const layout = useLayoutContext(hub);
  const board = useBoardContext(hub);
  const pallets = usePalletsContext(hub);
  const cells = useCellsContext(hub);
  const telemetry = useTelemetryContext(hub);
  const obstacles = useObstaclesContext(hub);
  const panel = usePanelContext();
  const changes = useChanges({
    ...obstacles,
    ...useEditsContext(hub),
    ...setup,
  });
  const select = useSelect({
    ...obstacles,
    ...useSelectionContext(),
    ...panel,
  });
  const room = useRoom({
    ...cells,
    ...pallets,
    ...layout,
    ...board,
    ...obstacles,
    ...telemetry,
  });

  useNote({ ...setup, ...obstacles, ...board, ...layout });

  return {
    hub,
    ...setup,
    ...layout,
    ...board,
    ...pallets,
    ...cells,
    ...useRidersContext(hub),
    ...telemetry,
    ...useAlarmsContext(hub),
    ...obstacles,
    ...changes,
    ...useRefusalsContext(hub),
    ...panel,
    ...select,
    ...room,
    ...useAdd({ ...obstacles, ...changes, ...room, ...select }),
    ...useViewContext(),
  };
};

export { useValue };
