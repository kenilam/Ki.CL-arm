import { random } from 'arm/pile';

type Range = readonly [number, number];

const draws = ({ seed }: { seed: number }) => {
  const next = random(seed);
  const between = ([min, max]: Range) => {
    return min + (max - min) * next();
  };

  return {
    between,
    whole: ([min, max]: Range) => {
      return min + Math.floor((max - min + 1) * next());
    },
    pick: <Item>(items: readonly Item[]) => {
      return items[Math.floor(items.length * next())];
    },
    around: ({
      at,
      from,
      to,
    }: {
      at: { x: number; z: number };
      from: number;
      to: number;
    }) => {
      const angle = between([0, 2 * Math.PI]);
      const distance = Math.sqrt(between([from * from, to * to]));

      return {
        x: at.x + distance * Math.cos(angle),
        z: at.z + distance * Math.sin(angle),
      };
    },
    name: (kind: string, count: number) => {
      return `${kind}-${seed}-${count + 1}`;
    },
  };
};

export { draws };
