import type { Stock } from './types';

const most = (stocks: Stock[]): Stock => {
  const top = (kind: Exclude<keyof Stock, 'cones'>) => {
    return Math.max(
      0,
      ...stocks.map((stock) => {
        return stock[kind];
      })
    );
  };
  const sizes = Map.groupBy(
    stocks.flatMap(({ cones }) => {
      return cones;
    }),
    ({ radius, height }) => {
      return `${radius} ${height}`;
    }
  );
  const cones = [...sizes.values()]
    .map((group) => {
      const [{ radius, height }] = group;

      return {
        radius,
        height,
        count: Math.max(
          ...group.map(({ count }) => {
            return count;
          })
        ),
      };
    })
    .toSorted((one, other) => {
      return one.radius - other.radius || one.height - other.height;
    });

  return {
    cases: top('cases'),
    pallets: top('pallets'),
    belts: top('belts'),
    boxes: top('boxes'),
    cones,
    spares: top('spares'),
    walkers: top('walkers'),
  };
};

export { most };
