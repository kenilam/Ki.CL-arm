import type { Spot } from 'arm/station/spec';

/** A place as text, to a millimetre, so the same place found twice is kept once. */
const key = ({ at, facing }: Spot) => {
  return [at.x, at.y, at.z, facing]
    .map((value) => {
      return value.toFixed(3);
    })
    .join();
};

export { key };
