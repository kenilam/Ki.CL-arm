import type { Cell, Hub } from 'arm/hub/state';

/**
 * The arms of the units beyond `cap`, from the units `ranked` nearest the
 * view first. Whole units run in that order for as long as their arms fit
 * under the cap, up to the first unit that doesn't fit; the nearest always
 * runs, alone over the cap if it must, and every unit after the first that
 * doesn't fit waits (D187).
 */
const pick = ({ ranked, cap }: { ranked: Cell[][]; cap: Hub['cap'] }) => {
  return new Set(
    ranked.reduce(
      (sum, unit, order) => {
        const full = sum.full || (order > 0 && sum.arms + unit.length > cap);

        return full
          ? {
              ...sum,
              full,
              waiting: [
                ...sum.waiting,
                ...unit.map(({ arm }) => {
                  return arm;
                }),
              ],
            }
          : { ...sum, arms: sum.arms + unit.length };
      },
      { arms: 0, full: false, waiting: [] as string[] }
    ).waiting
  );
};

export { pick };
