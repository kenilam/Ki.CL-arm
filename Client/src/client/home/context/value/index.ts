import { useBoardContext } from './board-context';
import { useCellsContext } from './cells-context';
import { useConsoleContext } from './console-context';
import { useEditsContext } from './edits-context';
import { useHoldContext } from './hold-context';
import { useLayoutContext } from './layout-context';
import { useLogContext } from './log-context';
import { useLooseContext } from './loose-context';
import { useObstaclesContext } from './obstacles-context';
import { usePalletsContext } from './pallets-context';
import { usePanelContext } from './panel-context';
import { usePicturesContext } from './pictures-context';
import { usePlayContext } from './play-context';
import { useRefusalsContext } from './refusals-context';
import { useRidersContext } from './riders-context';
import { useSelectionContext } from './selection-context';
import { useSetupContext } from './setup-context';
import { useStatsContext } from './stats-context';
import { useTelemetryContext } from './telemetry-context';
import { useTroublesContext } from './troubles-context';
import { useAdd } from './use-add';
import { useAddKind } from './use-add-kind';
import { useChanges } from './use-changes';
import { useNote } from './use-note';
import { useRecord } from './use-record';
import { useRoom } from './use-room';
import { useSelect } from './use-select';
import { useViewContext } from './view-context';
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
  const { change, ...edits } = useEditsContext(hub);
  const changes = useChanges({ ...obstacles, ...edits, ...setup, change });
  const floor = { ...layout, ...board, ...obstacles, ...walkers };
  const select = useSelect({ ...floor, ...useSelectionContext(), ...panel });
  const room = useRoom({ ...cells, ...pallets, ...floor, ...telemetry });
  const log = useLogContext(hub);

  useNote({ ...setup, ...edits, ...floor });
  useRecord({ hub, ...setup, ...floor, ...pallets, ...cells, ...log });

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
    ...useHoldContext(hub),
    ...useLooseContext(hub),
    ...usePicturesContext(),
    ...usePlayContext(hub),
    ...useRefusalsContext(hub),
    ...useRidersContext(hub),
    ...useStatsContext(hub),
    ...useTroublesContext(hub),
    ...useViewContext(hub),
  };
};

export { useValue };
