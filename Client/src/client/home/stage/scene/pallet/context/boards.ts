import { PALLET } from 'arm/grid/layout';

const [WIDTH, HEIGHT, DEPTH] = PALLET.size;
const BOARD = 0.022;
const BLOCK = HEIGHT - BOARD * 3;
const ROWS = [-0.5, 0, 0.5].map((row) => {
  return row * (DEPTH - 0.1);
});
const COLUMNS = [-0.5, 0, 0.5].map((column) => {
  return column * (WIDTH - 0.1);
});

// Seven boards on top, then under each of three rows a board, a block per column and a board.
const BOARDS = [
  ...Array.from({ length: 7 }, (_, index) => {
    return {
      at: [0, HEIGHT - BOARD / 2, (index / 6 - 0.5) * (DEPTH - 0.1)],
      size: [WIDTH, BOARD, 0.1],
    };
  }),
  ...ROWS.flatMap((z) => {
    return [
      { at: [0, BOARD * 1.5 + BLOCK, z], size: [WIDTH, BOARD, 0.1] },
      { at: [0, BOARD / 2, z], size: [WIDTH, BOARD, 0.1] },
      ...COLUMNS.map((x) => {
        return { at: [x, BOARD + BLOCK / 2, z], size: [0.1, BLOCK, 0.1] };
      }),
    ];
  }),
] as { at: [number, number, number]; size: [number, number, number] }[];

export { BOARDS };
