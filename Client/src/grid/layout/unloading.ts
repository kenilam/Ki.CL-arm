import type { Belt } from './types';

/** Whether an arm with `belts` past it only takes cases off them: at the end of every one. */
const unloading = (belts: Belt[]) => {
  return (
    belts.length > 0 &&
    belts.every(({ end }) => {
      return end;
    })
  );
};

export { unloading };
