import { type Hex, index } from 'arm/grid/hex';
import type { Layout, Line } from 'arm/grid/layout';

import type { Floor } from './overlapped';

/** The floor a change to the stations would leave: each arm on its cell, with the layout it gets there and its cases, set-out pallets and joints carried in its cell's frame; a new arm has none yet. */
const rebuilt = (
  before: Floor,
  {
    cells,
    layouts,
    lines,
    targets,
  }: {
    cells: { arm: string; hex: Hex }[];
    layouts: Map<string, Layout>;
    lines: Line[];
    targets: Floor['targets'];
  }
): Floor => {
  return {
    obstacles: before.obstacles,
    lines,
    targets,
    stations: cells.map(({ arm, hex }) => {
      const was = before.stations.find((one) => {
        return one.arm === arm;
      });

      return {
        arm,
        hex,
        layout: layouts.get(index(hex))!,
        cases: was?.cases ?? [],
        outbound: was?.outbound ?? [],
        joints: was?.joints ?? null,
      };
    }),
  };
};

export { rebuilt };
