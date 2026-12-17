import type { Solids } from 'arm/protocol';

const cut = ({ pallets, cases }: Solids): Solids => {
  return {
    obstacles: [],
    belts: [],
    pallets: pallets.filter(({ min, max }) => {
      return cases.some((one) => {
        const x = (one.min.x + one.max.x) / 2;
        const z = (one.min.z + one.max.z) / 2;

        return x > min.x && x < max.x && z > min.z && z < max.z;
      });
    }),
    cases,
  };
};

export { cut };
