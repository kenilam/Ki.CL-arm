import type { Answered, Applied } from './types';

const deletePallet = ({
  change: { id },
  edit,
  floor: { targets },
}: {
  change: { type: 'delete-pallet'; id: string };
  edit: number;
  floor: Answered;
}): Applied => {
  const target = targets.find((one) => {
    return one.id === id;
  });

  if (!target || target.leaving) {
    return { reason: 'gone' };
  }

  return { message: { type: 'remove', edit, id } };
};

export { deletePallet };
