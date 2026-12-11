import * as lines from 'arm/hub/lines';
import type { Cell, Hub } from 'arm/hub/state';

/**
 * The floor's units, each the cells of the arms a belt joins, its loaders
 * and its end arms, together with every arm their other belts join; an arm
 * on no belt is a unit alone (D125). A belt on its way off still joins its
 * arms, since it still carries to them (D187).
 */
const units = (hub: Pick<Hub, 'cells' | 'floor'>) => {
  return hub.floor.reduce(
    (found, line) => {
      const joined = new Set(
        lines.worked(hub, line).map(({ arm }) => {
          return arm;
        })
      );
      const touches = (unit: Cell[]) => {
        return unit.some(({ arm }) => {
          return joined.has(arm);
        });
      };

      return [
        ...found.filter((unit) => {
          return !touches(unit);
        }),
        found.filter(touches).flat(),
      ].filter((unit) => {
        return unit.length;
      });
    },
    hub.cells.map((cell) => {
      return [cell];
    })
  );
};

export { units };
