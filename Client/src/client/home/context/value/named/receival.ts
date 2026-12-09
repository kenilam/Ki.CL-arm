import { on } from './on';
import type { Naming, Pictured } from './types';

// One of the arm's own pallets by the order it was set down in, pictured with the cases the arm's cell has on it.
const receival = ({
  arm,
  number,
  room,
}: Omit<Naming, 'arm' | 'number'> & {
  arm: string;
  number: number;
}): Pictured | null => {
  const at = room.outbound[arm]?.[number - 1];
  const cases = room.cells.current.get(arm)?.cases ?? [];

  return at
    ? { number, picture: { kind: 'pallet', cases: on({ at, cases }) } }
    : null;
};

export { receival };
