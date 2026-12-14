import type { useCells } from 'arm/client/home/context/value/use-cells';
import type { useLog } from 'arm/client/home/context/value/use-log';
import type { usePallets } from 'arm/client/home/context/value/use-pallets';
import type { Subject } from 'arm/client/home/context/value/use-pictures';

import type { Floor, numbers } from './numbers';

// The floor as the page knows it, with what names a case and a receival pallet.
type Room = Floor &
  Pick<ReturnType<typeof usePallets>, 'outbound'> &
  Pick<ReturnType<typeof useCells>, 'cells'> &
  Pick<ReturnType<typeof useLog>, 'origins'>;

type Naming = {
  arm?: string;
  number: ReturnType<typeof numbers>;
  room: Room;
};

type Pictured = { number: number | null; picture: Subject };

export type { Naming, Pictured, Room };
