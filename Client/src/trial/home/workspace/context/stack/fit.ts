import { GAP, OVERHANG } from './constants';

const fit = (side: number, length: number) => {
  return Math.floor((side + OVERHANG + GAP) / (length + GAP));
};

export { fit };
