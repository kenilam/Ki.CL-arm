import type { Naming, Pictured } from './types';

// A pallet on the board, numbered in its own station's card, pictured with its pile as it is. One in a cell with no card has no number (D160, D171).
const pallet = ({
  id,
  number,
  room,
}: Naming & { id?: string }): Pictured | null => {
  const target = room.targets.find((one) => {
    return one.id === id;
  });

  return target
    ? {
        number: number.pallet(target),
        picture: { kind: 'pallet', cases: target.cases },
      }
    : null;
};

export { pallet };
