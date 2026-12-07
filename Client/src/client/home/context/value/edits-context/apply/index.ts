import { addPallet } from './add-pallet';
import { countPallet } from './count-pallet';
import { deleteBelt } from './delete-belt';
import { deletePallet } from './delete-pallet';
import { deleteStation } from './delete-station';
import { drawBelt } from './draw-belt';
import type { Answered } from './types';

const TYPES = {
  'add-pallet': addPallet,
  'count-pallet': countPallet,
  'delete-belt': deleteBelt,
  'delete-pallet': deletePallet,
  'delete-station': deleteStation,
  'draw-belt': drawBelt,
};

type Changes = {
  [K in keyof typeof TYPES]: Parameters<(typeof TYPES)[K]>[0]['change'];
};

type Change = Changes[keyof Changes];

type ApplyProps<K extends keyof Changes> = {
  change: Changes[K] & { type: K };
  edit: number;
  floor: Answered;
};

type Handlers = {
  [K in keyof Changes]: (props: ApplyProps<K>) => ReturnType<(typeof TYPES)[K]>;
};

const HANDLERS: Handlers = TYPES;

const apply = <K extends keyof Changes>(props: ApplyProps<K>) => {
  return HANDLERS[props.change.type](props);
};

export { apply };
export type { Answered, Reason } from './types';
export type { Change };
