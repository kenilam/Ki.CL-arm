import { type Hex, index } from 'arm/grid/hex';
import type { Reason } from 'arm/grid/refused';
import type { Hub, Structure } from 'arm/hub/state';

import { moved } from './moved';
import { next } from './next';
import { proposed } from './proposed';
import { rules } from './rules';
import { split } from './split';
import { unit } from './unit';

type Landed = ReturnType<typeof unit> & {
  hexes: Map<string, Hex>;
  after: ReturnType<typeof moved>['after'];
  laid: ReturnType<typeof proposed>;
};

// Where a unit lands with its anchor, an arm's cell or a belt's first cell, on `to` (D125).
const landing = (
  floor: Structure & Pick<Hub, 'floor'>,
  { kind, id, to }: Parameters<typeof unit>[1] & { to: Hex }
): { reason: Reason } | Landed => {
  const found = unit(floor, { kind, id });
  const anchor = {
    arm: found.cells.find(({ arm }) => {
      return arm === id;
    })?.hex,
    belt: found.lines.find((line) => {
      return line.id === id;
    })?.cells[0],
  }[kind];

  if (!anchor) {
    return { reason: 'gone' };
  }

  const hexes = new Map(
    [
      ...found.cells.map(({ hex }) => {
        return hex;
      }),
      ...found.lines.flatMap(({ cells }) => {
        return cells;
      }),
    ].map((hex) => {
      return [
        index(hex),
        { q: hex.q + to.q - anchor.q, r: hex.r + to.r - anchor.r },
      ];
    })
  );
  const { after, lifted } = moved(floor, { ...found, hexes });
  const reason = split(floor, found) ?? rules(lifted, after.cells, after.lines);

  if (reason) {
    return { reason };
  }

  return {
    ...found,
    hexes,
    after,
    laid: proposed(next(lifted, after.cells, after.lines)),
  };
};

export { landing };
export type { Landed };
