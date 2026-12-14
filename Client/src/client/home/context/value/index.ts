import { useBoardContext } from './board-context';
import { useCellsContext } from './cells-context';
import { useConsoleContext } from './console-context';
import { useEditsContext } from './edits-context';
import { useLayoutContext } from './layout-context';
import { useLogContext } from './log-context';
import { useObstaclesContext } from './obstacles-context';
import { usePalletsContext } from './pallets-context';
import { usePanelContext } from './panel-context';
import { useSelectionContext } from './selection-context';
import { useSetupContext } from './setup-context';
import { useTelemetryContext } from './telemetry-context';
import { useAdd } from './use-add';
import { useAddKind } from './use-add-kind';
import { useChanges } from './use-changes';
import { useHub } from './use-hub';
import { useNote } from './use-note';
import { useRecord } from './use-record';
import { useRoom } from './use-room';
import { useSelect } from './use-select';
import { useStandby } from './use-standby';
import { useWalkersContext } from './walkers-context';

const useValue = () => {
  const { hub, ...console } = useConsoleContext();
  const setup = useSetupContext(hub);
  const layout = useLayoutContext(hub);
  const board = useBoardContext(hub);
  const pallets = usePalletsContext(hub);
  const cells = useCellsContext(hub);
  const telemetry = useTelemetryContext(hub);
  const obstacles = useObstaclesContext(hub);
  const walkers = useWalkersContext(hub);
  const panel = usePanelContext();
  const edits = useEditsContext(hub);
  const changes = useChanges({ ...obstacles, ...edits, ...setup });
  const floor = { ...layout, ...board, ...obstacles, ...walkers };
  const select = useSelect({ ...floor, ...useSelectionContext(), ...panel });
  const room = useRoom({ ...cells, ...pallets, ...floor, ...telemetry });
  const log = useLogContext(hub);

  useNote({ ...setup, ...edits, ...floor });
  useRecord({ hub, ...setup, ...floor, ...pallets, ...cells, ...log });
  useStandby({ hub, ...console, ...floor });

  return {
    hub,
    ...cells,
    ...changes,
    ...console,
    ...edits,
    ...floor,
    ...log,
    ...pallets,
    ...panel,
    ...room,
    ...select,
    ...setup,
    ...telemetry,
    ...useAdd({ ...obstacles, ...changes, ...room, ...select }),
    ...useAddKind({ ...edits, ...changes, ...select }),
    ...useHub(hub),
  };
};

export { useValue };
