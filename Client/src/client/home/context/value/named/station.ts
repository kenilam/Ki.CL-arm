import type { Subject } from 'arm/client/home/context/value/pictures-context';

import type { Naming } from './types';

// An arm by its card's number and pictured as it stands, or by its belt's and pictured with it when it's the arm at a belt's end.
const station = ({ arm, number, room }: Naming & { arm: string }) => {
  const named = number.arm(arm);
  const length = room.structure.lines.find((one) => {
    return one.id === named?.belt;
  })?.cells.length;
  const picture: Subject = length ? { kind: 'belt', length } : { kind: 'arm' };

  return named ? { key: named.key, number: named.number, picture } : null;
};

export { station };
