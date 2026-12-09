import { centre, type Hex, SIDES } from 'arm/grid/hex';

import * as belt from 'arm/client/home/context/value/edits-context/apply/belt';

import { beltAt } from './belt-at';
import { starts } from './starts';
import type { Known } from './types';

// A spot is checked as a belt like any other, before it has names of its own.
const NAME = 'spot';

type Floor = Pick<
  Known,
  'arms' | 'lines' | 'obstacles' | 'stations' | 'structure' | 'targets'
>;

// The shortest belt out of a cell, through the first side it fits.
const first = (floor: Floor, start: Hex) => {
  for (const length of belt.LENGTHS) {
    for (const side of SIDES) {
      const laid = beltAt({
        arm: NAME,
        floor,
        length,
        line: NAME,
        side,
        start,
      });

      if (!laid.reason) {
        return [
          { start, side, length, centre: centre(start), drawn: laid.drawn },
        ];
      }
    }
  }

  return [];
};

// Where a belt can be added (D117), where an arm already on the floor loads it.
const belts = (floor: Floor) => {
  return starts(floor).flatMap((start) => {
    return first(floor, start);
  });
};

export { belts };
