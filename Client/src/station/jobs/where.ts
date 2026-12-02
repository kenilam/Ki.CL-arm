import { BUFFER, HERE } from 'arm/station/spec';

/** Where a move puts its case, for the log. */
const where = (to: string) => {
  return to === BUFFER
    ? 'on the buffer'
    : to === HERE
      ? 'own pallet'
      : 'on the belt';
};

export { where };
