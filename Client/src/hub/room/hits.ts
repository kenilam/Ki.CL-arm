import type { Box } from 'arm/protocol';
import { covers } from 'arm/grid/layout';

import { collide } from './collide';
import { enclose } from './enclose';
import { solids } from './solids';
import type { Room } from './types';

/** What obstacle `box` stands in, by id: every belt it covers, by the box round it, and everything standing there it meets, by its real outline; the arms aren't counted. */
const hits = (
  floor: Pick<Room, 'lines' | 'obstacles' | 'stations' | 'targets'>,
  box: Box
) => {
  const around = enclose(box);

  return [
    ...floor.lines
      .filter((line) => {
        return covers(line, around);
      })
      .map(({ id }) => {
        return id;
      }),
    ...solids(floor, box.id)
      .filter((solid) => {
        return collide(box, solid);
      })
      .map(({ id }) => {
        return id;
      }),
  ];
};

export { hits };
