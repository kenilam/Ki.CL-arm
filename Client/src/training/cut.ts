import type { Solids } from 'arm/protocol';

/** The small scene's solids: the pallets with cases on them and those cases, each named by its place in the list, since a pile's ids are drawn anew with each build and the reference names the cases its readings hold (D363). */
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
    cases: cases.map((one, index) => {
      return { ...one, id: `c${index}` };
    }),
  };
};

export { cut };
