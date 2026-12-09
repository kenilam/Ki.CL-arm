import type { Naming, Pictured } from './types';

// A pallet on the board, numbered in the arm's card or else in its claimer's, pictured with its pile as it is. One no arm reaches is on no card, so it has no number (D160).
const pallet = ({
  arm,
  id,
  number,
  room,
}: Naming & { id?: string }): Pictured | null => {
  const target = room.targets.find((one) => {
    return one.id === id;
  });

  return target
    ? {
        number: number.pallet(target.id, [arm ?? null, target.claimed]),
        picture: { kind: 'pallet', cases: target.cases },
      }
    : null;
};

export { pallet };
