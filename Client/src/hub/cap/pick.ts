import { centre } from 'arm/grid/hex';
import type { Cell, Hub } from 'arm/hub/state';

/**
 * The arms of the units beyond `cap`. Whole units run, nearest `at` first by
 * their nearest arm, for as long as their arms fit under the cap, up to the
 * first unit that doesn't fit; the nearest always runs, alone over the cap
 * if it must, and every unit after the first that doesn't fit waits (D187).
 */
const pick = ({
  units,
  cap,
  at,
}: {
  units: Cell[][];
  cap: Hub['cap'];
  at: NonNullable<Hub['view']>;
}) => {
  const ranked = units
    .map((unit) => {
      return {
        unit,
        near: Math.min(
          ...unit.map(({ hex }) => {
            const { x, z } = centre(hex);

            return Math.hypot(x - at.x, z - at.z);
          })
        ),
      };
    })
    .sort((a, b) => {
      return a.near - b.near;
    });

  return new Set(
    ranked.reduce(
      (sum, { unit }, order) => {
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
