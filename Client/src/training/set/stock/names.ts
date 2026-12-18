import type { Stock } from './types';

const run = (kind: string, count: number, from = 0) => {
  return Array.from({ length: count }, (_unused, index) => {
    return `${kind}-${from + index}`;
  });
};

const names = ({
  cases,
  pallets,
  belts,
  boxes,
  cones,
  spares,
  walkers,
}: Stock) => {
  const firsts = cones.map((_cone, index) => {
    return cones.slice(0, index).reduce((sum, { count }) => {
      return sum + count;
    }, boxes);
  });

  return {
    cases: run('case', cases),
    pallets: run('pallet', pallets),
    belts: run('belt', belts),
    boxes: run('obstacle', boxes),
    cones: cones.map(({ radius, height, count }, index) => {
      return { radius, height, names: run('obstacle', count, firsts[index]) };
    }),
    spares: run('spare', spares),
    walkers: run('walker', walkers),
  };
};

export { names };
