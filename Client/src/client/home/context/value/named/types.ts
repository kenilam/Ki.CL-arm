import type { useCellsContext } from 'arm/client/home/context/value/cells-context';
import type { useLogContext } from 'arm/client/home/context/value/log-context';
import type { usePalletsContext } from 'arm/client/home/context/value/pallets-context';
import type { Subject } from 'arm/client/home/context/value/pictures-context';

import type { Floor, numbers } from './numbers';

// The floor as the page knows it, with what names a case and a receival pallet.
type Room = Floor &
  Pick<ReturnType<typeof usePalletsContext>, 'outbound'> &
  Pick<ReturnType<typeof useCellsContext>, 'cells'> &
  Pick<ReturnType<typeof useLogContext>, 'origins'>;

type Naming = {
  arm?: string;
  number: ReturnType<typeof numbers>;
  room: Room;
};

type Pictured = { number: number | null; picture: Subject };

export type { Naming, Pictured, Room };
