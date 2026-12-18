import type { Cell } from './cells';
import type { Stock } from './stock';

const rounded = (value: number) => {
  return Number(value.toFixed(6));
};

const needs = ({
  world: { obstacles, pallets, belts, cases },
  moving,
}: Pick<Cell, 'world' | 'moving'>): Stock => {
  const cones = obstacles.filter(({ shape }) => {
    return shape === 'cone';
  });
  const sizes = Map.groupBy(
    cones.map(({ min, max }) => {
      return {
        radius: rounded((max.x - min.x) / 2),
        height: rounded(max.y - min.y),
      };
    }),
    ({ radius, height }) => {
      return `${radius} ${height}`;
    }
  );
  const most = (kind: keyof Cell['moving'][number]) => {
    return Math.max(
      0,
      ...moving.map((record) => {
        return record[kind].length;
      })
    );
  };

  return {
    cases: cases.length,
    pallets: pallets.length,
    belts: belts.length,
    boxes: obstacles.length - cones.length,
    cones: [...sizes.values()].map((group) => {
      return { ...group[0], count: group.length };
    }),
    spares: most('others'),
    walkers: most('walkers'),
  };
};

export { needs };
