import { addBelt } from './add-belt';
import { addPallet } from './add-pallet';
import { addStation } from './add-station';
import { countPallet } from './count-pallet';
import { deleteBelt } from './delete-belt';
import { deletePallet } from './delete-pallet';
import { deleteStation } from './delete-station';
import { lengthBelt } from './length-belt';
import { movePallet } from './move-pallet';
import { relocate } from './relocate';
import type { Known } from './types';

const TYPES = {
  'add-belt': addBelt,
  'add-pallet': addPallet,
  'add-station': addStation,
  'count-pallet': countPallet,
  'delete-belt': deleteBelt,
  'delete-pallet': deletePallet,
  'delete-station': deleteStation,
  'length-belt': lengthBelt,
  'move-pallet': movePallet,
  relocate,
};

type Changes = {
  [K in keyof typeof TYPES]: Parameters<(typeof TYPES)[K]>[0]['change'];
};

type Change = Changes[keyof Changes];

type ApplyProps<K extends keyof Changes> = {
  change: Changes[K] & { type: K };
  edit: number;
  floor: Known;
};

type Handlers = {
  [K in keyof Changes]: (props: ApplyProps<K>) => ReturnType<(typeof TYPES)[K]>;
};

const HANDLERS: Handlers = TYPES;

const apply = <K extends keyof Changes>(props: ApplyProps<K>) => {
  return HANDLERS[props.change.type](props);
};

export { apply };
export { LENGTHS } from './belt';
export { belts } from './belts';
export { before } from './before';
export { CASES } from './constants';
export { known } from './known';
export * as landings from './landings';
export { loading, slots } from './slots';
export { starts } from './starts';
export type { Answered, Applied, Arms, Known, Reason } from './types';
export type { Change };
export { wanted } from './wanted';
