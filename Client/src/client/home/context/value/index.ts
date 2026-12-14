import { useAddObstacle } from './use-add-obstacle';
import { useAddStationPart } from './use-add-station-part';
import { useBoard } from './use-board';
import { useCells } from './use-cells';
import { useChanges } from './use-changes';
import { useConsole } from './use-console';
import { useEdits } from './use-edits';
import { useHub } from './use-hub';
import { useLayout } from './use-layout';
import { useLog } from './use-log';
import { useNote } from './use-note';
import { useObstacles } from './use-obstacles';
import { usePallets } from './use-pallets';
import { usePanel } from './use-panel';
import { useRecord } from './use-record';
import { useRemoteHint } from './use-remote-hint';
import { useRoom } from './use-room';
import { useSelect } from './use-select';
import { useSelection } from './use-selection';
import { useSetup } from './use-setup';
import { useStandby } from './use-standby';
import { useTelemetry } from './use-telemetry';
import { useWalkers } from './use-walkers';

const useValue = () => {
  const { hub, ...console } = useConsole();
  const setup = useSetup(hub);
  const layout = useLayout(hub);
  const board = useBoard(hub);
  const pallets = usePallets(hub);
  const cells = useCells(hub);
  const telemetry = useTelemetry(hub);
  const obstacles = useObstacles(hub);
  const walkers = useWalkers(hub);
  const panel = usePanel();
  const edits = useEdits(hub);
  const changes = useChanges({ ...obstacles, ...edits, ...setup });
  const floor = { ...layout, ...board, ...obstacles, ...walkers };
  const select = useSelect({ ...floor, ...useSelection(), ...panel });
  const room = useRoom({ ...cells, ...pallets, ...floor, ...telemetry });
  const log = useLog(hub);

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
    ...useAddObstacle({ ...obstacles, ...changes, ...room, ...select }),
    ...useAddStationPart({ ...edits, ...changes, ...select }),
    ...useRemoteHint({ ...console, ...floor, ...panel }),
    ...useHub(hub),
  };
};

export { useValue };
