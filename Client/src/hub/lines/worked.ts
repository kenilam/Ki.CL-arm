import { beside, type Line as Geometry, reaches } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';

/** The arms that work a line, nearest its origin first. */
const worked = ({ cells }: Pick<Hub, 'cells'>, found: Geometry) => {
  return cells
    .filter(({ hex }) => {
      return reaches(found, hex);
    })
    .map((cell) => {
      return { ...cell, ...beside(found, cell.hex) };
    })
    .sort((a, b) => {
      return a.along - b.along;
    });
};

export { worked };
