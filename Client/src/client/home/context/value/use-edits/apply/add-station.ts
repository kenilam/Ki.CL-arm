import { index } from 'arm/grid/hex';
import * as lines from 'arm/hub/lines';
import * as structures from 'arm/hub/structure';

import { wanted } from 'arm/client/home/context/value/wanted';

import { laidOut } from './laid-out';
import { near } from './near';
import type { Applied, Known } from './types';

// On the cell nearest the point with nothing in it that the hub's rules take, where the new arm works one belt at most: it never joins a belt's fixed end or loads two (D87, D100). It comes with no pallet, and goes nowhere it would move a neighbour's buffer onto a slot something holds or off cases set aside on it (D168), or stand in an obstacle (D166).
const addStation = ({
  change: { arm, at },
  edit,
  floor,
}: {
  change: { type: 'add-station'; at: { x: number; z: number }; arm: string };
  edit: number;
  floor: Known;
}): Applied => {
  const { lines: laid, structure } = floor;
  const before = wanted(structure);
  const hex = near({ at }).find((one) => {
    const cells = [...before.cells, { hex: one, arm }];

    if (
      structure.cells.some(({ hex }) => {
        return index(hex) === index(one);
      }) ||
      structures.rules({ ...structure, floor: laid }, cells, before.lines) ||
      laidOut({ cells, floor, lines: before.lines })
    ) {
      return false;
    }

    return (
      lines.floor({ cells, lines: before.lines }).filter((line) => {
        return lines.worked({ cells }, line).some((worker) => {
          return worker.arm === arm;
        });
      }).length <= 1
    );
  });

  if (!hex) {
    return { reason: 'no_cell' };
  }

  return {
    message: {
      type: 'structure',
      edit,
      cells: [...before.cells, { hex, arm }],
      lines: before.lines,
    },
  };
};

export { addStation };
