import type { Line } from 'arm/grid/layout';

const BELT = 0.04;
const RAIL = { height: 0.08, lip: 0.02, width: 0.03 };

type Part = {
  id: string;
  at: [number, number, number];
  size: [number, number, number];
  material: 'housing' | 'metal';
  roller?: boolean;
};

// The belt in its own frame, along +x: the deck, a rail and legs each side, and a roller at each end.
const parts = ({ line }: { line: Line }): Part[] => {
  const length = line.end - line.start;
  const count = Math.max(1, Math.floor(length));
  const sides = [-1, 1].map((side) => {
    return (side * (line.width + RAIL.width)) / 2;
  });

  return [
    {
      id: 'deck',
      at: [0, line.height - BELT / 2, 0],
      size: [length, BELT, line.width],
      material: 'housing',
    },
    ...sides.flatMap((z): Part[] => {
      return [
        {
          id: `rail:${z}`,
          at: [0, line.height + RAIL.lip - RAIL.height / 2, z],
          size: [length, RAIL.height, RAIL.width],
          material: 'metal',
        },
        ...Array.from({ length: count + 1 }, (_, index): Part => {
          const x = -length / 2 + 0.1 + (index * (length - 0.2)) / count;

          return {
            id: `leg:${z}:${x}`,
            at: [x, (line.height - BELT) / 2, z],
            size: [0.05, line.height - BELT, 0.05],
            material: 'metal',
          };
        }),
      ];
    }),
    ...[-1, 1].map((end): Part => {
      return {
        id: `roller:${end}`,
        at: [(end * length) / 2, line.height - BELT / 2, 0],
        size: [BELT * 0.75, line.width, 0],
        material: 'metal',
        roller: true,
      };
    }),
  ];
};

export { parts };
export type { Part };
