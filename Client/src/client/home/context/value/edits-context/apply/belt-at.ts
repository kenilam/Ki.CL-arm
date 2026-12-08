import { type Hex, index, type Side } from 'arm/grid/hex';
import * as lines from 'arm/hub/lines';

import * as belt from 'arm/client/home/context/value/edits-context/apply/belt';
import { wanted } from 'arm/client/home/context/value/wanted';

import { covered } from './covered';
import type { Answered } from './types';

// A belt from `start` out through `side`, `length` cells long, its pickup arm on the last (D86, D107): its first cell clear, on no other belt, laid by the hub's rules, and loaded by an arm already on the floor (D117).
const beltAt = ({
  arm,
  floor,
  length,
  line,
  side,
  start,
}: {
  arm: string;
  floor: Pick<Answered, 'lines' | 'obstacles' | 'stations' | 'structure'>;
  length: number;
  line: string;
  side: Side;
  start: Hex;
}) => {
  const { obstacles, stations, structure } = floor;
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

  if (crossed || busy || covered({ hex: start, obstacles })) {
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
