import { type Hex, index, type Side } from 'arm/grid/hex';
import * as lines from 'arm/hub/lines';

import * as belt from 'arm/client/home/context/value/edits-context/apply/belt';
import { wanted } from 'arm/client/home/context/value/wanted';

import type { Known } from './types';

// A belt from `start` out through `side`, `length` cells long, its pickup arm on the last (D86, D107): its first cell on no other belt, laid by the hub's rules and clear of every obstacle (D166), and loaded by an arm already on the floor (D117).
const beltAt = ({
  arm,
  floor,
  length,
  line,
  side,
  start,
}: {
  arm: string;
  floor: Pick<
    Known,
    'arms' | 'lines' | 'obstacles' | 'stations' | 'structure' | 'targets'
  >;
  length: number;
  line: string;
  side: Side;
  start: Hex;
}) => {
  const { stations, structure } = floor;
  const here = (hex: Hex) => {
    return index(hex) === index(start);
  };
  const crossed = structure.lines.some(({ cells }) => {
    return cells.some(here);
  });
  // An arm on the first cell loads the belt from there, as on every preset, once it works no belt of its own.
  const busy = stations
    .find(({ hex }) => {
      return here(hex);
    })
    ?.layout.belts.some(({ id }) => {
      return !structure.leaving.lines.has(id);
    });

  if (crossed || busy) {
    return { reason: 'no_cell' as const };
  }

  const laid = belt.lay({
    belt: { arm, length, line, side, start },
    before: wanted(structure),
    floor,
  });

  if (laid.reason) {
    return { reason: laid.reason };
  }

  const loaded = lines.worked(laid, laid.drawn).some((worker) => {
    return worker.arm !== arm;
  });

  if (!loaded) {
    return { reason: 'unworked' as const };
  }

  return laid;
};

export { beltAt };
