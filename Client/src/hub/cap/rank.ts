import { centre } from 'arm/grid/hex';
import type { Cell, Hub } from 'arm/hub/state';

/** The units nearest `at` first, each by its nearest arm (D187). */
const rank = ({
  units,
  at,
}: {
  units: Cell[][];
  at: NonNullable<Hub['view']>;
}) => {
  return units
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
    })
    .map(({ unit }) => {
      return unit;
    });
};

export { rank };
