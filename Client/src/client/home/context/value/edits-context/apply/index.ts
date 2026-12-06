import { addPallet } from './add-pallet';
import { countPallet } from './count-pallet';
import { deletePallet } from './delete-pallet';
import { deleteStation } from './delete-station';
import type { Answered, Applied } from './types';

type Change =
  | Parameters<typeof addPallet>[0]['change']
  | Parameters<typeof countPallet>[0]['change']
  | Parameters<typeof deletePallet>[0]['change']
  | Parameters<typeof deleteStation>[0]['change'];

const apply = ({
  change,
  edit,
  floor,
}: {
  change: Change;
  edit: number;
  floor: Answered;
}): Applied => {
  switch (change.type) {
    case 'add-pallet':
      return addPallet({ change, edit, floor });
    case 'count-pallet':
      return countPallet({ change, edit, floor });
    case 'delete-pallet':
      return deletePallet({ change, edit, floor });
    case 'delete-station':
      return deleteStation({ change, edit, floor });
  }
};

export { apply };
export type { Answered, Reason } from './types';
export type { Change };
