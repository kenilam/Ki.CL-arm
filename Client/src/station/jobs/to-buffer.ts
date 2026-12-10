import { LOOSE } from 'arm/station/spec';
import type { Order, Station } from 'arm/station/state';

/** Whether `order` takes its case to the buffer: a loose case does, unless the arm has none and stacks it on a pallet of its own (D178). */
const toBuffer = (station: Station, { of }: Order) => {
  return of === LOOSE && station.layout.buffer !== null;
};

export { toBuffer };
